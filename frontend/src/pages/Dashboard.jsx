import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('/api/notes', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setNotes(res.data);
      setLoading(false);
    });
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    await axios.delete(`/api/notes/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNotes(notes.filter(note => note._id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl mx-auto">
        <h2 className="text-2xl font-bold text-white mb-6">Your Notes</h2>
        {loading ? (
          <div className="text-purple-400 font-bold text-center">Loading...</div>
        ) : (
          <div className="grid gap-6">
            {notes.map(note => (
              <div key={note._id || note.shareId} className="bg-gray-800 rounded-xl shadow p-4 flex flex-col">
                <div className="font-semibold text-white">{note.originalFileName}</div>
                <div className="text-gray-300 mt-2">{note.summary.slice(0, 120)}...</div>
                <div className="mt-2 text-xs text-gray-500">Created: {new Date(note.createdAt).toLocaleString()}</div>
                <a
                  href={`/shared/${note.shareId}`}
                  className="text-blue-400 underline mt-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Share Link
                </a>
                <button
                  onClick={() => handleDelete(note._id)}
                  className="mt-4 bg-gradient-to-r from-red-400 to-pink-400 text-white px-4 py-1 rounded-full font-bold shadow self-end"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}