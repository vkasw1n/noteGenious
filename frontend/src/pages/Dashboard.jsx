import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    axios
      .get('/api/notes', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!mounted) return;
        setNotes(res.data || []);
      })
      .catch(() => {})
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await axios.delete(`/api/notes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      // ignore for now
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white">
      {/* Hero */}
      <div className="py-20 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-yellow-300">
              Turn Documents into Smart Study Notes
            </h1>
            <p className="mt-4 text-gray-300 max-w-2xl">
              Upload PDFs, DOCX or TXT and get concise summaries tailored for teachers or students. Generate quizzes, audio narration, and shareable notes — all in seconds.
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/upload')}
                className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition text-white px-5 py-3 rounded-full font-semibold shadow-lg"
              >
                Upload a Document
              </button>

              <button
                onClick={() => navigate('/quiz')}
                className="inline-flex items-center gap-3 border border-gray-700 text-gray-200 px-4 py-3 rounded-full hover:bg-gray-800 transition"
              >
                Try a Sample Quiz
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-6 text-sm text-gray-400">
              <div>• Role-based summaries (Teacher / Student)</div>
              <div>• Student levels (Topper / Average / Beginner)</div>
              <div>• Quiz generation, TTS, and sharing</div>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-gradient-to-tr from-gray-800 to-gray-700 rounded-2xl p-6 shadow-xl">
              <div className="text-sm text-gray-300">Example Summary</div>
              <div className="mt-3 text-gray-100 leading-relaxed max-h-64 overflow-auto">
                {`• Key idea: Efficient note generation reduces study time.
• Quiz: 5 multiple-choice questions with instant feedback.
• Audio narration: Listen to the summary on the go.`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-xl p-6">
            <h4 className="font-bold text-lg">Smart Summaries</h4>
            <p className="text-gray-300 mt-2">Context-aware summaries tuned for teachers and students at different levels.</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6">
            <h4 className="font-bold text-lg">Auto Quiz Generator</h4>
            <p className="text-gray-300 mt-2">Generate MCQs and short-answer questions from your notes instantly.</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6">
            <h4 className="font-bold text-lg">Voice Narration</h4>
            <p className="text-gray-300 mt-2">Export audio narration for mobile listening or presentations.</p>
          </div>
        </div>
      </div>

      {/* Your notes */}
      <div className="py-8 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Notes</h2>
            <button onClick={() => navigate('/upload')} className="text-sm text-gray-300 underline">New Upload</button>
          </div>

          {loading ? (
            <div className="text-purple-400 font-bold text-center">Loading...</div>
          ) : notes.length === 0 ? (
            <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-300">
              No notes yet — upload a document to get started.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {notes.map((note) => (
                <div key={note._id || note.shareId} className="bg-gray-800 rounded-2xl shadow p-6 flex flex-col">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{note.originalFileName}</div>
                      <div className="text-gray-400 text-sm mt-1">{new Date(note.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <a href={`/shared/${note.shareId}`} className="text-blue-400 underline text-sm" target="_blank" rel="noreferrer">Share</a>
                    </div>
                  </div>

                  <div className="text-gray-300 mt-4 line-clamp-4">{note.summary}</div>

                  <div className="mt-4 flex items-center justify-end gap-3">
                    <button onClick={() => navigate(`/shared/${note.shareId}`)} className="text-sm text-gray-200 px-4 py-2 rounded bg-gray-700">View</button>
                    <button onClick={() => handleDelete(note._id)} className="text-sm text-white px-4 py-2 rounded bg-red-500">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}