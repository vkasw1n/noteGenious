import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

export default function SharedNote() {
  const { shareId } = useParams();
  const [note, setNote] = useState(null);

  useEffect(() => {
    axios.get(`/api/notes/shared/${shareId}`).then(res => setNote(res.data));
  }, [shareId]);

  if (!note) return <div>Loading...</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4">Shared Note</h2>
        <p className="mb-4">{note.summary}</p>
        {note.audioUrl && (
          <audio controls src={note.audioUrl} className="mb-4 w-full" />
        )}
        <h3 className="text-xl font-semibold mb-2">Quiz</h3>
        <ul>
          {note.quiz.map((q, i) => (
            <li key={i} className="mb-2">{q.question}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}