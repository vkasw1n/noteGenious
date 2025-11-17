import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Upload() {
  const navigate = useNavigate();

  // State
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState('topper');
  const [error, setError] = useState('');
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);
  const [file, setFile] = useState(null);
  const [canSummarize, setCanSummarize] = useState(false);
  const [modelType, setModelType] = useState('groq');
  const [quizCount, setQuizCount] = useState(5);
  const fileInputRef = useRef();
  const audioRef = useRef(null);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const utterRef = useRef(null);

  // Drag state
  const [dragActive, setDragActive] = useState(false);

  /* ------------------------- Load Last Result ------------------------- */
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('lastResult');
      if (raw && !result) {
        setResult(JSON.parse(raw));
      }
    } catch (e) {}
  }, []);

  // load speechSynthesis voices
  useEffect(() => {
    const load = () => {
      if (!window.speechSynthesis) return;
      const v = window.speechSynthesis.getVoices() || [];
      setVoices(v);
      if (v.length && !selectedVoice) setSelectedVoice(v[0].name);
    };
    load();
    if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = load;
    return () => { if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null; };
  }, [selectedVoice]);

  /* ------------------------- Drag Handlers ------------------------- */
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
    if (e.dataTransfer.files?.[0]) {
      setFile(e.dataTransfer.files[0]);
      setCanSummarize(true);
    }
  };

  /* ------------------------- File Upload ------------------------- */
  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setCanSummarize(true);
    }
  };

  const buildFormData = () => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('level', level);
    formData.append('startPage', startPage);
    formData.append('endPage', endPage);
    formData.append('modelType', modelType);
    formData.append('quizCount', quizCount);
    return formData;
  };

  const handleFileUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/notes/upload', buildFormData(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      setResult(res.data);
      sessionStorage.setItem('lastResult', JSON.stringify(res.data));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process');
    }

    setLoading(false);
  };

  // speak the displayed summary using Web Speech API
  const speakSummary = (text) => {
    if (!window.speechSynthesis) return;
    stopSpeech();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    const v = voices.find((x) => x.name === selectedVoice);
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    utterRef.current = u;
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };

  // sanitize a generated summary for TTS (remove noisy symbols, normalize bullets/headings)
  const cleanForTTS = (raw) => {
    if (!raw) return '';
    let s = String(raw);
    // collapse repeated stars/equals/underscores to space or sentence
    s = s.replace(/\*{2,}/g, ' ');
    s = s.replace(/={2,}/g, '. ');
    s = s.replace(/_{2,}/g, ' ');

    // split lines, remove leading bullet markers, trim
    const lines = s.split(/\r?\n/).map(line => {
      let l = line.trim();
      l = l.replace(/^[\*\-\+\u2022]+\s*/, '');
      // replace multiple punctuation at ends
      l = l.replace(/^[^\w]+|[^\w]+$/g, '');
      // convert chapter separators or colons to period for clearer pauses
      l = l.replace(/:\s*/g, '. ');
      // remove stray equals or long dashes
      l = l.replace(/[=]{1,}/g, ' ');
      l = l.replace(/\u2014|\u2013|-{2,}/g, ' ');
      return l;
    }).filter(Boolean);

    // join with sentence breaks
    s = lines.join('. ');
    // remove any remaining sequences of non-word characters except basic punctuation
    s = s.replace(/[^\w\s\.,!\?']+/g, ' ');
    // collapse spaces
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  };

  const stopSpeech = () => {
    if (window.speechSynthesis && window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    utterRef.current = null;
    setSpeaking(false);
  };

  // play server-generated audio (if available)
  const playServerAudio = () => {
    try {
      if (audioRef.current) audioRef.current.play();
    } catch (e) {}
  };

  // cleanup on unmount
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  /* ------------------------- UI ------------------------- */
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="w-full max-w-3xl mx-auto">
        
        {/* File Upload Box */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors duration-200 ${
            dragActive ? 'border-purple-400 bg-gray-800' : 'border-purple-600 bg-gray-900'
          }`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
        >
          <img
            src="/mascot.svg"
            alt="Mascot"
            className="w-32 mb-4"
            onError={(e) => { e.target.onerror = null; e.target.src = '/mascot.svg'; }}
          />
          <div className="text-white text-xl font-semibold mb-2">
            Drag & drop a PDF, DOCX, or TXT file to upload
          </div>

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
        </div> 

        {/* Options */}
        <div className="mt-6 flex flex-col items-center">
          <label className="text-gray-200 mb-2 font-semibold">Student Level:</label>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="mb-4 w-48 p-2 rounded bg-gray-800 text-white border border-purple-400"
          >
            <option value="topper">Topper</option>
            <option value="average">Average</option>
            <option value="beginner">Beginner</option>
          </select>

          {/* Quiz Count */}
          <div className="mt-2">
            <label className="text-gray-200 mb-1 font-semibold">Number of quiz questions:</label>
            <input
              type="number"
              min={1}
              max={50}
              value={quizCount}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isFinite(v) || v < 1) setQuizCount(1);
                else setQuizCount(Math.min(50, Math.floor(v)));
              }}
              className="p-2 rounded bg-gray-800 text-white border border-purple-400 w-32"
            />
            <div className="text-gray-400 text-xs mt-1">How many MCQs to generate</div>
          </div>

          {/* Page Range */}
          <div className="flex gap-4 mt-4">
            <input
              type="number"
              min={1}
              value={startPage}
              onChange={(e) => setStartPage(Number(e.target.value))}
              className="p-2 rounded bg-gray-800 text-white border border-purple-400 w-24"
              placeholder="Start Page"
            />
            <input
              type="number"
              min={startPage}
              value={endPage}
              onChange={(e) => setEndPage(Number(e.target.value))}
              className="p-2 rounded bg-gray-800 text-white border border-purple-400 w-24"
              placeholder="End Page"
            />
          </div>

          {/* Model Type */}
          <label className="text-gray-200 mb-2 font-semibold mt-4">Model Type:</label>
          <select
            value={modelType}
            onChange={(e) => setModelType(e.target.value)}
            className="mb-4 w-48 p-2 rounded bg-gray-800 text-white border border-purple-400"
          >
            <option value="groq">Groq (Llama 3)</option>
            <option value="bart">BART (facebook/bart-large-cnn)</option>
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-6 text-purple-400 font-bold text-center">
            <span className="animate-pulse">Processing your document...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 text-red-400 font-bold text-center">
            {error}
          </div>
        )}

        {/* Summary Result */}
        {result && (
          <div className="mt-8 bg-gray-800 rounded-xl p-6 text-white shadow-lg max-w-3xl mx-auto">
            <div className="flex items-start justify-between">
              <h3 className="text-2xl font-bold mb-4">📝 Lecture Note</h3>
              <div className="flex items-center gap-2">
                {voices.length > 0 && (
                  <select value={selectedVoice} onChange={(e) => setSelectedVoice(e.target.value)} className="p-1 rounded bg-gray-700 text-white border text-sm">
                    {voices.map((v, i) => (
                      <option key={i} value={v.name}>{v.name}{v.lang ? ` (${v.lang})` : ''}</option>
                    ))}
                  </select>
                )}
                <button onClick={() => speakSummary(cleanForTTS(result.summary))} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-sm">{speaking ? 'Playing...' : 'Play'}</button>
                <button onClick={stopSpeech} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-sm">Stop</button>
                {result.audioUrl && (
                  <button onClick={playServerAudio} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-sm">Play Server</button>
                )}
              </div>
            </div>

            <CleanNote summary={result.summary} />

            {/* TTS controls for the generated summary */}
            <div className="mt-4">
              <div className="flex items-center gap-3 flex-wrap">
                {voices.length > 0 && (
                  <select value={selectedVoice} onChange={(e) => setSelectedVoice(e.target.value)} className="p-2 rounded bg-gray-700 text-white border">
                    {voices.map((v, i) => (
                      <option key={i} value={v.name}>{v.name}{v.lang ? ` (${v.lang})` : ''}</option>
                    ))}
                  </select>
                )}

                <label className="text-sm text-gray-300">Rate</label>
                <input type="range" min="0.6" max="1.6" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-36" />

                <button onClick={() => speakSummary(cleanForTTS(result.summary))} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded">{speaking ? 'Playing...' : 'Play (TTS)'}</button>
                <button onClick={stopSpeech} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded">Stop</button>

                {result.audioUrl && (
                  <>
                    <button onClick={playServerAudio} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded">Play Server Audio</button>
                    <audio ref={audioRef} src={result.audioUrl} className="hidden" />
                  </>
                )}
              </div>
            </div>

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

        {/* Quiz Section */}
        {result?.quiz?.length > 0 && (
          <div className="mt-8 bg-gray-800 rounded-xl p-6 text-white shadow-lg max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">🧩 Quiz</h3>

            <div className="flex items-center justify-between">
              <div className="text-gray-200">
                A quiz was generated for this note.
              </div>

              <button
                className="bg-gradient-to-r from-green-400 to-teal-500 text-white px-4 py-2 rounded-full font-bold shadow"
                onClick={() =>
                  navigate('/quiz', {
                    state: {
                      quiz: result.quiz,
                      title: result.originalFileName || 'Quiz',
                    },
                  })
                }
              >
                {(() => {
                  const mcq = result.quiz.filter((q) => q.type === 'mcq').length;
                  return `Take Quiz (${mcq} MCQs)`;
                })()}
              </button>
            </div>
          </div>
        )}

        {/* Summarize Button */}
        {canSummarize && (
          <button
            className="bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 py-2 rounded-full font-bold shadow mt-6"
            onClick={handleFileUpload}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Summarize'}
          </button>
        )}
      </div>

      <div className="mt-8 text-gray-400 text-center text-xs max-w-3xl">
        By uploading your file, you agree to Note-Genious's Terms of Service. Avoid copyright violations.
      </div>
    </div>
  );
}

/* ------------------------- CleanNote Component ------------------------- */
function CleanNote({ summary }) {
  const lines = summary
    .replace(/[#*]+/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return (
    <div className="bg-gray-800 rounded-xl p-6 text-white shadow-lg space-y-2">
      {lines.map((line, idx) => {
        if (
          /^[A-Z0-9 \-()]+$/.test(line) ||
          /^[A-Za-z0-9 .\-()]+:$/.test(line) ||
          line.toLowerCase().startsWith('definition')
        ) {
          return (
            <div key={idx} className="font-bold text-lg text-purple-400 mt-4 mb-2">
              {line}
            </div>
          );
        }

        if (/^\d+\./.test(line)) {
          return (
            <div key={idx} className="ml-4 text-gray-200">
              {line}
            </div>
          );
        }

        if (/^(\+|-|•)/.test(line)) {
          return (
            <div key={idx} className="ml-8 text-gray-300">
              {line.replace(/^(\+|-|•)\s*/, '• ')}
            </div>
          );
        }

        return (
          <div key={idx} className="text-gray-200">
            {line}
          </div>
        );
      })}
    </div>
  );
}
