import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Home, CalendarDays, Plus, ClipboardList, Trophy, BarChart2, List, Users, FileText, X, LogOut } from 'lucide-react';

const studentNav = [
  { to: '/student/dashboard', label: 'Dashboard', icon: <Home size={18} /> },
  { to: '/student/events', label: 'Browse Events', icon: <CalendarDays size={18} /> },
  { to: '/student/create-event', label: 'Create Event', icon: <Plus size={18} /> },
  { to: '/student/my-events', label: 'My Events', icon: <ClipboardList size={18} /> },
  { to: '/student/leaderboard', label: 'Leaderboard', icon: <Trophy size={18} /> },
];

const adminNav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: <BarChart2 size={18} /> },
  { to: '/admin/events', label: 'Event Management', icon: <List size={18} /> },
  { to: '/admin/students', label: 'Students', icon: <Users size={18} /> },
  { to: '/admin/analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: <FileText size={18} /> },
];

export default function Sidebar({ isOpen, toggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user?.role === 'admin' ? adminNav : studentNav;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      {/* Overlay on mobile */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={toggle} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 z-30
        bg-gradient-to-b from-violet-900 via-purple-900 to-indigo-900
        text-white flex flex-col shadow-2xl
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-xl"><Home size={18} /></div>
            <div>
              <div className="font-bold text-lg leading-tight">EventVista</div>
              <div className="text-xs text-purple-300 capitalize">{user?.role} Portal</div>
            </div>
          </div>
          <button onClick={toggle} className="lg:hidden text-white/70 hover:text-white"><X size={18} /></button>
        </div>

        {/* User Info */}
        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{user?.name}</div>
              <div className="text-xs text-purple-300 truncate">{user?.department || 'Admin'}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => window.innerWidth < 1024 && toggle()}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-white text-purple-900 shadow-lg'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'}
              `}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-white transition-all"
          >
            <span className="text-lg"><LogOut size={18} /></span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
