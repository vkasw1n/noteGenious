import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function Upload() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState('topper');
  const [error, setError] = useState('');
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);
  const [file, setFile] = useState(null);
  const [canSummarize, setCanSummarize] = useState(false);
  const [modelType, setModelType] = useState('groq'); // 'groq' or 'bart'
  const fileInputRef = useRef();

  // Drag and drop handlers
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setCanSummarize(true);
    }
  };

  const handleFileUpload = async (file) => {
    setLoading(true);
    setError('');
    setResult(null);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('level', level);
    formData.append('startPage', startPage);
    formData.append('endPage', endPage);
    formData.append('modelType', modelType);
    try {
      const res = await axios.post('/api/notes/upload', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process');
    }
    setLoading(false);
  };

  const handleSummarize = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('level', level);
    formData.append('startPage', startPage);
    formData.append('endPage', endPage);
    formData.append('modelType', modelType);
    try {
      const res = await axios.post('/api/notes/upload', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="w-full max-w-3xl mx-auto"> {/* <-- changed from max-w-xl to max-w-3xl */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors duration-200 ${dragActive ? 'border-purple-400 bg-gray-800' : 'border-purple-600 bg-gray-900'}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
        >
          <img src="../assets/bunny.png" alt="Mascot" className="w-32 mb-4" />
          <div className="text-white text-xl font-semibold mb-2">Drag & drop a PDF, DOCX, or TXT file to upload</div>
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button
            className="bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 py-2 rounded-full font-bold shadow mt-2"
            onClick={() => fileInputRef.current.click()}
          >
            + Select files
          </button>
          <div className="mt-2 text-gray-400 text-sm">Or, upload from Google Drive (coming soon)</div>
        </div>
        <div className="mt-6 flex flex-col items-center">
          <label className="text-gray-200 mb-2 font-semibold">Student Level:</label>
          <select
            value={level}
            onChange={e => setLevel(e.target.value)}
            className="mb-4 w-48 p-2 rounded bg-gray-800 text-white border border-purple-400"
          >
            <option value="topper">Topper</option>
            <option value="average">Average</option>
            <option value="beginner">Beginner</option>
          </select>
          <div className="flex gap-4 mt-4">
            <input
              type="number"
              min={1}
              value={startPage}
              onChange={e => setStartPage(Number(e.target.value))}
              className="p-2 rounded bg-gray-800 text-white border border-purple-400 w-24"
              placeholder="Start Page"
            />
            <input
              type="number"
              min={startPage}
              value={endPage}
              onChange={e => setEndPage(Number(e.target.value))}
              className="p-2 rounded bg-gray-800 text-white border border-purple-400 w-24"
              placeholder="End Page"
            />
          </div>
          <label className="text-gray-200 mb-2 font-semibold mt-4">Model Type:</label>
          <select
            value={modelType}
            onChange={e => setModelType(e.target.value)}
            className="mb-4 w-48 p-2 rounded bg-gray-800 text-white border border-purple-400"
          >
            <option value="groq">Groq (Llama 3)</option>
            <option value="bart">BART (facebook/bart-large-cnn)</option>
          </select>
        </div>
        {loading && (
          <div className="mt-6 text-purple-400 font-bold text-center">
            <span className="animate-pulse">Processing your document...</span>
          </div>
        )}
        {error && <div className="mt-6 text-red-400 font-bold text-center">{error}</div>}
        {result && (
          <div className="mt-8 bg-gray-800 rounded-xl p-6 text-white shadow-lg max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">📝 Lecture Note</h3>
            <CleanNote summary={result.summary} />
            {result.audioUrl && (
              <div className="mb-4 mt-6">
                <h4 className="font-semibold mb-1">Voice Narration</h4>
                <audio controls src={result.audioUrl} className="w-full" />
              </div>
            )}
            {result.shareId && (
              <div className="mt-4">
                <span className="font-semibold">Share this note:</span>
                <a
                  href={`/shared/${result.shareId}`}
                  className="text-blue-400 underline ml-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {window.location.origin}/shared/{result.shareId}
                </a>
              </div>
            )}
          </div>
        )}
        {/* Quiz Section (in your note view) */}
        {result && result.quiz && result.quiz.length > 0 && (
          <div className="mt-8 bg-gray-800 rounded-xl p-6 text-white shadow-lg max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">🧩 Quiz</h3>
            <ul className="space-y-6">
              {result.quiz.map((q, idx) => (
                <QuizQuestion key={idx} question={q} />
              ))}
            </ul>
          </div>
        )}
        {canSummarize && (
          <button
            className="bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 py-2 rounded-full font-bold shadow mt-4"
            onClick={handleSummarize}
            disabled={loading}
          >
            {loading ? "Processing..." : "Summarize"}
          </button>
        )}
      </div>
      <div className="mt-8 text-gray-400 text-center text-xs max-w-3xl">
        By uploading your file, you acknowledge that you agree to Note-Genious's Terms of Service & Community Guidelines. Please be sure not to violate others’ copyright or privacy rights.
      </div>
    </div>
  );
}

// QuizQuestion component
function QuizQuestion({ question }) {
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");

  const handleOption = (opt) => {
    setSelected(opt);
    if (opt === question.answer) setFeedback("✅ Correct!");
    else setFeedback("❌ Try again.");
  };

  return (
    <li>
      <div className="font-semibold text-lg mb-2">{question.question}</div>
      {question.type === "mcq" && (
        <div className="flex flex-col gap-2">
          {question.options.map((opt, i) => (
            <button
              key={i}
              className={`px-4 py-2 rounded-full border font-medium ${
                selected === opt
                  ? opt === question.answer
                    ? "bg-green-500 text-white"
                    : "bg-red-500 text-white"
                  : "bg-gray-700 text-white border-purple-400"
              }`}
              onClick={() => handleOption(opt)}
              disabled={selected !== null}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
      {feedback && <div className="mt-2 text-purple-400 font-bold">{feedback}</div>}
    </li>
  );
}

function CleanNote({ summary }) {
  // Remove markdown symbols and split by lines
  const lines = summary
    .replace(/[#*]+/g, '') // Remove # and *
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  return (
    <div className="bg-gray-800 rounded-xl p-6 text-white shadow-lg space-y-2">
      {lines.map((line, idx) => {
        // Headings: lines in ALL CAPS or ending with ":" or starting with "Definition"
        if (
          /^[A-Z0-9 \-()]+$/.test(line) || // ALL CAPS
          line.match(/^[A-Za-z0-9 .\-()]+:$/) ||
          line.toLowerCase().startsWith('definition')
        ) {
          return (
            <div key={idx} className="font-bold text-lg text-purple-400 mt-4 mb-2">
              {line}
            </div>
          );
        }
        // Numbered lists
        if (line.match(/^\d+\./)) {
          return (
            <div key={idx} className="ml-4 text-gray-200">
              {line}
            </div>
          );
        }
        // Bullet points
        if (line.match(/^\+|^-|•/)) {
          return (
            <div key={idx} className="ml-8 text-gray-300">
              {line.replace(/^(\+|-|•)\s*/, '• ')}
            </div>
          );
        }
        // Regular text
        return (
          <div key={idx} className="text-gray-200">
            {line}
          </div>
        );
      })}
    </div>
  );
}