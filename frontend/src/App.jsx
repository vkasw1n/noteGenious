import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Upload from './pages/Upload.jsx';
import SharedNote from './pages/SharedNote';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/shared/:shareId" element={<SharedNote />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Router>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="p-8 text-center">
        <h1 className="text-3xl font-bold text-white">Note-Genious</h1>
        <p className="mt-2 text-gray-300">AI-powered note-taking for students and teachers.</p>
      </div>
    </div>
  );
}