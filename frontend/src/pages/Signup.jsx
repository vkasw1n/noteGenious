import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("/api/auth/signup", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.msg || "Signup failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <div className="bg-gray-800 rounded-xl shadow p-8 w-full max-w-md flex flex-col items-center">
       <img
            src="/mascot.svg"
            alt="Mascot"
            className="w-32 mb-4"
            onError={(e) => { e.target.onerror = null; e.target.src = '/mascot.svg'; }}
          />
        <h2 className="text-2xl font-bold text-white mb-4">Sign Up</h2>
        <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            name="name"
            type="text"
            placeholder="Name"O
            value={form.name}
            onChange={handleChange}
            required
            className="p-2 rounded bg-gray-700 text-white border border-purple-400"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="p-2 rounded bg-gray-700 text-white border border-purple-400"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="p-2 rounded bg-gray-700 text-white border border-purple-400"
          />
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="p-2 rounded bg-gray-700 text-white border border-purple-400"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-400 to-pink-400 text-white px-6 py-2 rounded-full font-bold shadow mt-2"
            disabled={loading}
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        {error && <div className="mt-4 text-red-400 font-bold text-center">{error}</div>}
        <div className="mt-4 text-gray-400 text-sm">
          Already have an account?{" "}
          <a href="/login" className="text-purple-400 underline">
            Login
          </a>
        </div>
      </div>
    </div>
  );
}