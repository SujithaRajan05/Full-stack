import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import toast from 'react-hot-toast';
import { Target, User, Briefcase, Eye, EyeOff, Key } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const queryRole = new URLSearchParams(location.search).get('role');
  const [role, setRole] = useState(queryRole === 'admin' ? 'admin' : 'student');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login(formData.email, formData.password, role);
      const { token, user } = res.data;
      login(user, token);
      socketService.connect(user.id, user.role);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      await authService.forgotPassword(forgotEmail);
      toast.success('Reset instructions sent! (check console in dev mode)');
      setShowForgot(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error sending reset email');
    }
  };

  if (showForgot) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Forgot Password</h2>
        <p className="text-gray-500 text-sm mb-6">Enter your email and we'll send reset instructions.</p>
        <form onSubmit={handleForgot} className="space-y-4">
          <input type="email" placeholder="Your email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none" required />
          <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition">Send Reset Link</button>
          <button type="button" onClick={() => setShowForgot(false)} className="w-full py-3 text-gray-500 text-sm hover:text-gray-700 transition"><span className="inline-flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-left"><polyline points="15 18 9 12 15 6"></polyline></svg> Back to Login</span></button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xl shadow-purple-500/40"><Target size={36} color="white" /></div>
          <h1 className="text-3xl font-extrabold text-white">EventVista</h1>
          <p className="text-purple-300 text-sm mt-1">College Event Management Platform</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
          {/* Role Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-900 rounded-xl p-1 mb-6">
            <button
              onClick={() => setRole('student')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${role === 'student' ? 'bg-white dark:bg-gray-700 text-purple-700 shadow-sm' : 'text-gray-500'}`}
            >
              <div className="flex items-center justify-center gap-2"><User size={16} /> <span>Student</span></div>
            </button>
            <button
              onClick={() => setRole('admin')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${role === 'admin' ? 'bg-white dark:bg-gray-700 text-purple-700 shadow-sm' : 'text-gray-500'}`}
            >
              <div className="flex items-center justify-center gap-2"><Briefcase size={16} /> <span>Admin</span></div>
            </button>
          </div>

          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
            {role === 'admin' ? 'Admin Login' : 'Student Login'}
          </h2>
          <p className="text-gray-400 text-sm mb-6">Sign in to your {role} account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder={role === 'admin' ? 'admin@eventvista.edu' : 'student@college.edu'}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none text-sm transition"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Your password"
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none text-sm transition pr-12"
                  required
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 text-sm">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={() => setShowForgot(true)} className="text-xs text-purple-600 hover:underline">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-purple-500/30 disabled:opacity-60 mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : `Sign in as ${role === 'admin' ? 'Admin' : 'Student'}`}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-purple-600 font-semibold hover:underline">Sign up</Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-2">Demo Credentials</p>
            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <p className="flex items-center gap-2"><Key size={14} /> Admin: admin@eventvista.edu / Admin@123</p>
              <p className="flex items-center gap-2"><User size={14} /> Student: student1@college.edu / Student@123</p>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          <Link to="/" className="hover:text-white transition"><span className="inline-flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-left"><polyline points="15 18 9 12 15 6"></polyline></svg> Back to Home</span></Link>
        </p>
      </div>
    </div>
  );
}
