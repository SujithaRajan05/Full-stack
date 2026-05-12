import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Target, Sun, Moon, Ticket, BarChart2, Bell, Award, FileText, Star } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const features = [
    { icon: <Ticket size={28} />, title: 'Event Management', desc: 'Create, manage and track events with full lifecycle support' },
    { icon: <BarChart2 size={28} />, title: 'Analytics Dashboard', desc: 'Real-time insights, charts, and department-wise statistics' },
    { icon: <Bell size={28} />, title: 'Live Notifications', desc: 'Instant updates via Socket.io when events are approved or updated' },
    { icon: <Ticket size={28} />, title: 'QR Attendance', desc: 'Unique QR codes for each registration for seamless attendance' },
    { icon: <Award size={28} />, title: 'Leaderboard', desc: 'Department rankings based on participation and engagement' },
    { icon: <FileText size={28} />, title: 'Reports & Export', desc: 'Download event data as CSV for analysis and reporting' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center text-xl"><Target size={18} color="white" /></div>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">EventVista</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="text-gray-400 hover:text-white transition">{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button onClick={() => navigate('/login?role=admin')} className="px-5 py-2.5 text-sm font-semibold bg-white/10 hover:bg-white/20 rounded-xl transition border border-white/20">
            Login
          </button>
          <button onClick={() => navigate('/signup')} className="px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 rounded-xl transition shadow-lg">
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-8 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-purple-500/20 border border-purple-500/30 rounded-full px-4 py-2 text-sm text-purple-300 mb-8">
          <span className="flex items-center"><Star size={14} /></span> College Event Management Platform
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
          Manage Events
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            Effortlessly
          </span>
        </h1>
        <p className="text-lg text-gray-300 mb-12 max-w-2xl mx-auto">
          EventVista is a complete platform for college event management — from creation and approval to registration, QR attendance, and analytics.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl font-bold text-lg hover:opacity-90 shadow-2xl shadow-purple-500/30 transition"
          >
            Start as Student →
          </button>
          <button
            onClick={() => navigate('/login?role=admin')}
            className="px-8 py-4 bg-white/10 border border-white/20 rounded-2xl font-bold text-lg hover:bg-white/20 transition"
          >
            Admin Login
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16">
          {[['100+', 'Events'], ['5K+', 'Students'], ['10+', 'Departments']].map(([val, label]) => (
            <div key={label} className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="text-2xl font-bold text-purple-300">{val}</div>
              <div className="text-xs text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-8 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Everything You Need</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center pb-8 text-gray-500 text-sm">
        © 2025 EventVista — Built with React, Node.js & MongoDB
      </div>
    </div>
  );
}
