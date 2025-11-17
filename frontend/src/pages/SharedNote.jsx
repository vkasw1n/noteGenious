import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function SharedNote() {
  const { shareId } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    axios
      .get(`/api/notes/shared/${shareId}`)
      .then((res) => { if (mounted) setNote(res.data); })
      .catch(() => {})
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, [shareId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!note) return <div className="min-h-screen flex items-center justify-center">Note not found</div>;

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(note.summary || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { /* ignore */ }
  };

  const downloadTxt = () => {
    const blob = new Blob([note.summary || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${shareId || 'note'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const playAudio = () => { if (audioRef.current) audioRef.current.play(); };

  const mcqCount = Array.isArray(note.quiz) ? note.quiz.filter((q) => q.type === 'mcq').length : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-4">
          <div className="lg:col-span-1 bg-gradient-to-b from-gray-900 to-gray-800 p-6 text-white flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold">Note Actions</h3>
              <p className="text-sm text-gray-300 mt-1">Quick actions for this shared note</p>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <button onClick={copySummary} className="w-full bg-white/10 hover:bg-white/20 px-3 py-2 rounded">{copied ? 'Copied' : 'Copy Summary'}</button>
              <button onClick={downloadTxt} className="w-full bg-white/10 hover:bg-white/20 px-3 py-2 rounded">Download TXT</button>
              {note.audioUrl && <button onClick={playAudio} className="w-full bg-white/10 hover:bg-white/20 px-3 py-2 rounded">Play Audio</button>}
              <button onClick={() => navigate('/quiz', { state: { quiz: note.quiz, title: 'Quiz' } })} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-2 rounded text-white">Take Quiz ({mcqCount} MCQ{mcqCount === 1 ? '' : 's'})</button>
            </div>

            <div className="mt-auto text-xs text-gray-400">
              <div>Shared ID</div>
              <div className="font-mono mt-1 break-all">{shareId}</div>
            </div>
          </div>

          <div className="lg:col-span-3 p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-extrabold">Shared Note</h1>
                <p className="text-sm text-gray-500 mt-1">A clean, readable version of the note.</p>
              </div>
              <div className="hidden md:block text-sm text-gray-500">Created: N/A</div>
            </div>

            <div className="mt-6 prose prose-invert max-w-none">
              <FormattedSummary summary={note.summary} />
            </div>

            {note.audioUrl && (
              <div className="mt-6">
                <audio ref={audioRef} controls src={note.audioUrl} className="w-full" />
              </div>
            )}

            {Array.isArray(note.quiz) && note.quiz.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-3">Quiz</h3>
                <div className="grid gap-4">
                  {note.quiz.map((q, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="font-semibold">{i + 1}. {q.question}</div>
                      {Array.isArray(q.options) && (
                        <ul className="mt-2 list-disc ml-5 text-gray-700">
                          {q.options.map((o, j) => <li key={j}>{o}</li>)}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function inlineFormat(text) {
  // Bold **text** -> <strong>
  return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function FormattedSummary({ summary }) {
  if (!summary) return null;
  const lines = String(summary).split(/\r?\n/).map(l => l.trim());

  let html = '';
  let inList = false;

  for (let rawLine of lines) {
    if (!rawLine) {
      if (inList) { html += '</ul>'; inList = false; }
      html += '<p></p>';
      continue;
    }

    // Heading style: **SOMETHING** or ALL CAPS lines
    const boldHeading = rawLine.match(/^\*\*(.+?)\*\*$/);
    if (boldHeading) {
      if (inList) { html += '</ul>'; inList = false; }
      const h = escapeHtml(boldHeading[1]);
      html += `<h3 class="text-xl font-bold mt-4 mb-2">${inlineFormat(h)}</h3>`;
      continue;
    }

    const allCaps = /^[^a-z]*[A-Z0-9][^a-z]*$/.test(rawLine) && rawLine.length > 8;
    if (allCaps) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h4 class="text-md font-semibold mt-3 mb-1">${escapeHtml(rawLine)}</h4>`;
      continue;
    }

    // Bullet lines starting with * or -
    const bullet = rawLine.match(/^([\*\-\+]\s+)(.+)$/);
    if (bullet) {
      if (!inList) { html += '<ul class="ml-6 list-disc">'; inList = true; }
      html += `<li>${inlineFormat(escapeHtml(bullet[2]))}</li>`;
      continue;
    }

    // Normal paragraph
    if (inList) { html += '</ul>'; inList = false; }
    html += `<p>${inlineFormat(escapeHtml(rawLine))}</p>`;
  }

  if (inList) html += '</ul>';

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}