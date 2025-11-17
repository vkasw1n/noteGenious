import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Upload from './pages/Upload.jsx';
import SharedNote from './pages/SharedNote';
import Dashboard from './pages/Dashboard';
import QuizPage from './pages/QuizPage';

export default function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/shared/:shareId" element={<SharedNote />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Router>
  );
}

function Home() {
  const exampleText = `TOPIC: Adaptive Streaming and QoS techniques for real-time video conferencing.

This note demonstrates key strategies for maintaining smooth playback under variable bandwidth, including adaptive bitrate, jitter buffers, and packet loss concealment.`;

  // const [voices, setVoices] = useState([]);
  // const [selectedVoice, setSelectedVoice] = useState(null);
  // const [rate, setRate] = useState(1);
  // const [speaking, setSpeaking] = useState(false);
  // const utterRef = useRef(null);

  // useEffect(() => {
  //   const load = () => {
  //     const v = window.speechSynthesis.getVoices();
  //     setVoices(v);
  //     if (v.length && !selectedVoice) setSelectedVoice(v[0].name);
  //   };
  //   load();
  //   window.speechSynthesis.onvoiceschanged = load;
  //   return () => { window.speechSynthesis.onvoiceschanged = null; };
  // }, [selectedVoice]);

  // const speak = (text) => {
  //   if (!window.speechSynthesis) return;
  //   stop();
  //   const u = new SpeechSynthesisUtterance(text);
  //   u.rate = rate;
  //   const v = voices.find((x) => x.name === selectedVoice);
  //   if (v) u.voice = v;
  //   u.onend = () => setSpeaking(false);
  //   utterRef.current = u;
  //   window.speechSynthesis.speak(u);
  //   setSpeaking(true);
  // };

  // const stop = () => {
  //   if (window.speechSynthesis && window.speechSynthesis.speaking) {
  //     window.speechSynthesis.cancel();
  //   }
  //   utterRef.current = null;
  //   setSpeaking(false);
  // };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white">
      <div className="max-w-6xl mx-auto px-6 py-28">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-yellow-300">
              Note-Genious
            </h1>
            <p className="mt-4 text-gray-300 max-w-xl">
              AI-powered note-taking for students and teachers. Upload documents, get role- and level-aware summaries, auto-generated quizzes, and voice narration — all in one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/upload" className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition text-white px-5 py-3 rounded-full font-semibold shadow-lg">
                Upload a Document
              </Link>

              <Link to="/dashboard" className="inline-flex items-center gap-3 border border-gray-700 text-gray-200 px-4 py-3 rounded-full hover:bg-gray-800 transition">
                Dashboard
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-400">
              <div>• Role-based summaries</div>
              <div>• Quiz generation</div>
              <div>• Voice narration & sharing</div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Link to="/upload" className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded">Try Upload</Link>
              <Link to="/dashboard" className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded">Open Dashboard</Link>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="bg-gray-800 rounded-2xl p-6 shadow-xl">
              <h4 className="text-sm text-gray-300">Example Summary</h4>
              <div className="mt-3 text-gray-100 leading-relaxed max-h-64 overflow-auto">
                <p><strong>TOPIC:</strong> Adaptive Streaming and QoS techniques for real-time video conferencing.</p>
                <p className="mt-2">This note demonstrates key strategies for maintaining smooth playback under variable bandwidth, including adaptive bitrate, jitter buffers, and packet loss concealment.</p>
                <p className="mt-2 text-xs text-gray-400">Try uploading a PDF to generate a similar summary and a short quiz.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}