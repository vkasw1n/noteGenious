import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function QuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const quiz = location.state?.quiz || [];
  const title = location.state?.title || 'Quiz';
  const [answers, setAnswers] = useState({});

  if (!quiz || quiz.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
        <div className="bg-gray-800 rounded-xl p-8 text-white max-w-2xl w-full text-center">
          <h2 className="text-2xl font-bold mb-4">No Quiz Found</h2>
          <p className="mb-6">There is no quiz data to display. Generate a quiz from an uploaded note first.</p>
          <button className="px-4 py-2 bg-purple-500 rounded" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>
    );
  }

  const handleSelect = (qidx, optIdx) => {
    if (answers[qidx] != null) return; // already answered
    const q = quiz[qidx];
    const correct = q.answer ?? q.correct ?? null; // accept index or value
    let ok = null;
    if (correct == null) ok = null;
    else if (typeof correct === 'number') ok = correct === optIdx;
    else ok = (q.options && q.options[optIdx] === correct) || String(q.options?.[optIdx]).trim() === String(correct).trim();

    setAnswers(prev => ({ ...prev, [qidx]: { selected: optIdx, ok } }));
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <button onClick={() => navigate(-1)} className="text-sm text-gray-300 underline">Back</button>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 space-y-6">
          {quiz.map((q, idx) => {
            const entry = answers[idx];
            const selected = entry?.selected;
            const status = entry?.ok;
            return (
              <div key={idx} className="p-4 rounded-md bg-gray-700">
                <div className="font-semibold text-white mb-3">{idx + 1}. {q.question}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(q.options || []).map((opt, i) => {
                    const isSelected = selected === i;
                    const correctRaw = q.answer ?? q.correct ?? null;
                    const normalize = (v) => String(v ?? '').trim();
                    const correct = typeof correctRaw === 'number' ? correctRaw === i : normalize(correctRaw) === normalize(opt);
                    let classes = 'relative text-left px-4 py-3 rounded-md border flex items-center justify-between';
                    if (selected == null) classes += ' bg-gray-800 text-white border-gray-600';
                    else {
                      if (isSelected) classes += correct ? ' bg-green-500 text-white border-green-600' : ' bg-red-500 text-white border-red-600';
                      else if (correct) classes += ' bg-green-600 text-white border-green-700';
                      else classes += ' bg-gray-800 text-white border-gray-600';
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => handleSelect(idx, i)}
                        disabled={selected != null}
                        className={classes}
                      >
                        <span className="flex-1 text-left">{opt}</span>
                        {selected != null && correct && (
                          <span className="ml-3 text-sm font-semibold text-white bg-green-700 px-2 py-1 rounded">✔</span>
                        )}
                        {selected != null && isSelected && !correct && (
                          <span className="ml-3 text-sm font-semibold text-white bg-red-600 px-2 py-1 rounded">✖</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {status != null && (
                  <div className={`mt-3 font-bold ${status ? 'text-green-400' : 'text-red-400'}`}>
                    {status ? '✅ Correct' : '❌ Incorrect'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-right">
          <button className="px-4 py-2 bg-purple-500 rounded text-white" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
        </div>
      </div>
    </div>
  );
}
