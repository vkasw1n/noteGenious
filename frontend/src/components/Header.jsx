import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Header() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="bg-gray-950 text-white px-8 py-4 flex items-center justify-between shadow">
      <div className="flex items-center gap-4">
        <img src="/mascot.svg" alt="Note-Genious mascot" className="w-11 h-11 rounded-md shadow-md" />
        <span className="font-bold text-xl tracking-wide">Note-Genious</span>
      </div>
      <nav className="flex gap-6 items-center">
        <Link to="/" className="hover:text-purple-400 font-semibold">Home</Link>
        <Link to="/upload" className="hover:text-purple-400 font-semibold">Upload</Link>
        <Link to="/dashboard" className="hover:text-purple-400 font-semibold">Dashboard</Link>
        {token ? (
          <button
            onClick={handleLogout}
            className="bg-gradient-to-r from-purple-400 to-pink-400 px-4 py-1 rounded-full font-bold text-white shadow ml-4"
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="hover:text-purple-400 font-semibold">Login</Link>
            <Link to="/signup" className="hover:text-purple-400 font-semibold">Sign Up</Link>
          </>
        )}
      </nav>
    </header>
  );
}