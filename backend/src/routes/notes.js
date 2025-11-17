import express from 'express';
import auth from '../middleware/auth.js';
import Note from '../models/Note.js';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { getAudioUrl } from '../utils/voice.js';
import { generateQuiz } from '../utils/quiz2.js';
import mammoth from 'mammoth';
import { summarize } from '../controllers/noteController.js';

const router = express.Router();

// Multer setup (store in /tmp, memory ok for small files)
const upload = multer({ dest: 'tmp/' });

// GET /api/notes - list user's notes
router.get('/', auth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .select('originalFileName summary createdAt shareId')
      .sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// POST /api/notes/upload - upload and process note
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('No file uploaded');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { originalname, path: filePath } = req.file;
    const level = req.body.level;
    const startPage = parseInt(req.body.startPage) || 1;
    const endPage = parseInt(req.body.endPage) || 1;
    if (!level) {
      console.error('Level missing');
      return res.status(400).json({ error: 'Level is required (e.g., topper, average, beginner)' });
    }
    let text = '';
    try {
      if (req.file.mimetype === 'application/pdf') {
        const dataBuffer = fs.readFileSync(req.file.path);
        const data = await pdfParse(dataBuffer);
        // Count total pages (pdf-parse provides numpages)
        const totalPages = data.numpages || data.text.split('\n\n').length;
        // Clamp page range
        const safeStart = Math.max(1, Math.min(startPage, totalPages));
        const safeEnd = Math.max(safeStart, Math.min(endPage, totalPages));
        if (safeStart > totalPages || safeEnd > totalPages) {
          return res.status(400).json({ error: `Page range exceeds document length (${totalPages} pages)` });
        }
        const pages = data.text.split('\n\n'); // crude split, adjust if needed
        const selectedText = pages.slice(safeStart - 1, safeEnd).join('\n\n');
        text = selectedText || data.text;
      } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.extractRawText({ path: req.file.path });
        const docPages = result.value.split('\f');
        const totalPages = docPages.length;
        const safeStart = Math.max(1, Math.min(startPage, totalPages));
        const safeEnd = Math.max(safeStart, Math.min(endPage, totalPages));
        if (safeStart > totalPages || safeEnd > totalPages) {
          return res.status(400).json({ error: `Page range exceeds document length (${totalPages} pages)` });
        }
        const selectedText = docPages.slice(safeStart - 1, safeEnd).join('\n');
        text = selectedText || result.value;
      } else if (req.file.mimetype === 'text/plain') {
        text = fs.readFileSync(req.file.path, 'utf8');
      } else {
        console.error('Unsupported file type:', req.file.mimetype);
        return res.status(400).json({ error: 'Unsupported file type' });
      }
      if (!text.trim()) {
        console.error('File is empty or could not be parsed');
        return res.status(400).json({ error: 'File is empty or could not be parsed' });
      }
      console.log('Parsed text:', text.slice(0, 100));
      const { role } = req.user;
      console.log('Calling Groq with role:', role, 'level:', level);
      // Limit text before summarization
      const MAX_CHARS = 12000;
      if (text.length > MAX_CHARS) {
        text = text.slice(0, MAX_CHARS);
      }
      const { modelType } = req.body;
      const summary = await summarize(text, role, level, modelType);
      console.log('Summary:', summary);
      const audioUrl = await getAudioUrl(summary);
      const shareId = uuidv4();
      // parse quizCount robustly (multipart form values are strings)
      let quizCount = 5;
      if (req.body && typeof req.body.quizCount !== 'undefined') {
        const n = parseInt(String(req.body.quizCount), 10);
        if (!Number.isNaN(n) && n > 0) quizCount = Math.min(100, n);
      }
      console.log('Requested quizCount:', req.body.quizCount, 'parsed:', quizCount);
      const quizItems = await generateQuiz(summary, quizCount);
      console.log('Generated quiz items length:', Array.isArray(quizItems) ? quizItems.length : typeof quizItems);
      const note = await Note.create({
        user: req.user.id,
        originalFileName: originalname,
        summary,
        quiz: quizItems,
        audioUrl,
        shareId
      });
      res.json({
        id: note._id,
        summary: note.summary,
        quiz: note.quiz,
        audioUrl: note.audioUrl,
        shareId: note.shareId,
        createdAt: note.createdAt
      });
    } catch (err) {
      console.error('Inner upload error:', err);
      res.status(500).json({ error: err.message || 'Failed to process file' });
    } finally {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.error('Outer upload error:', err);
    res.status(500).json({ error: 'Failed to process file', details: err.message });
  }
});

// GET /api/notes/:id - get note detail
router.get('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    if (note.user.toString() !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    res.json({
      id: note._id,
      originalFileName: note.originalFileName,
      summary: note.summary,
      quiz: note.quiz,
      audioUrl: note.audioUrl,
      shareId: note.shareId,
      createdAt: note.createdAt
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// Get a note by shareId (public access)
router.get('/shared/:shareId', async (req, res) => {
  try {
    const note = await Note.findOne({ shareId: req.params.shareId });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({
      summary: note.summary,
      quiz: note.quiz,
      audioUrl: note.audioUrl,
      createdAt: note.createdAt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/notes/:id - delete a note
router.delete('/:id', auth, async (req, res) => {
  try {
    await Note.deleteOne({ _id: req.params.id, user: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;