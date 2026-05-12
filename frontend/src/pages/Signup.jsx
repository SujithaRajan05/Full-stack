import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import { DEPARTMENTS } from '../utils/helpers';
import toast from 'react-hot-toast';
import { Target, User, Briefcase, Eye, EyeOff } from 'lucide-react';

const inputCls = 'w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none text-sm transition';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5';

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [studentData, setStudentData] = useState({
    name: '', contactNumber: '', registerNumber: '', email: '', department: 'CSE', password: '', confirmPassword: ''
  });
  const [adminData, setAdminData] = useState({
    name: '', contactNumber: '', email: '', password: '', confirmPassword: '', adminCode: ''
  });

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (studentData.password !== studentData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (studentData.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = studentData;
      const res = await authService.registerStudent(payload);
      // After registration require user to login explicitly
      toast.success('Account created successfully. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    if (adminData.password !== adminData.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = adminData;
      const res = await authService.registerAdmin(payload);
      toast.success('Admin account created. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xl shadow-purple-500/40">
            <Target size={36} color="white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Join EventVista</h1>
          <p className="text-purple-300 text-sm mt-1">Create your account to get started</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
          {/* Role Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-900 rounded-xl p-1 mb-6">
            <button onClick={() => setRole('student')} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${role === 'student' ? 'bg-white dark:bg-gray-700 text-purple-700 shadow-sm' : 'text-gray-500'}`}>
              <div className="flex items-center justify-center gap-2"><User size={16} /> <span>Student</span></div>
            </button>
            <button onClick={() => setRole('admin')} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${role === 'admin' ? 'bg-white dark:bg-gray-700 text-purple-700 shadow-sm' : 'text-gray-500'}`}>
              <div className="flex items-center justify-center gap-2"><Briefcase size={16} /> <span>Admin</span></div>
            </button>
          </div>

          {role === 'student' ? (
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Student Registration</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelCls}>Full Name</label>
                  <input type="text" className={inputCls} placeholder="Your full name" value={studentData.name}
                    onChange={e => setStudentData({ ...studentData, name: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Contact Number</label>
                  <input type="tel" className={inputCls} placeholder="9876543210" value={studentData.contactNumber}
                    onChange={e => setStudentData({ ...studentData, contactNumber: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Register Number</label>
                  <input type="text" className={inputCls} placeholder="2021CS1001" value={studentData.registerNumber}
                    onChange={e => setStudentData({ ...studentData, registerNumber: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Department</label>
                  <select className={inputCls} value={studentData.department}
                    onChange={e => setStudentData({ ...studentData, department: e.target.value })}>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Email Address</label>
                  <input type="email" className={inputCls} placeholder="your@college.edu" value={studentData.email}
                    onChange={e => setStudentData({ ...studentData, email: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} className={`${inputCls} pr-12`} placeholder="Min 6 chars" value={studentData.password}
                      onChange={e => setStudentData({ ...studentData, password: e.target.value })} required />
                    <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-3.5 text-gray-400 text-sm">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Confirm Password</label>
                  <input type="password" className={inputCls} placeholder="Repeat password" value={studentData.confirmPassword}
                    onChange={e => setStudentData({ ...studentData, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 transition shadow-lg disabled:opacity-60 mt-2">
                {loading ? 'Creating Account...' : 'Create Student Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Admin Registration</h2>
              <div>
                <label className={labelCls}>Admin Name</label>
                <input type="text" className={inputCls} placeholder="Full name" value={adminData.name}
                  onChange={e => setAdminData({ ...adminData, name: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Contact Number</label>
                <input type="tel" className={inputCls} placeholder="9876543210" value={adminData.contactNumber}
                  onChange={e => setAdminData({ ...adminData, contactNumber: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" className={inputCls} placeholder="admin@college.edu" value={adminData.email}
                  onChange={e => setAdminData({ ...adminData, email: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Password</label>
                  <input type="password" className={inputCls} placeholder="Min 6 chars" value={adminData.password}
                    onChange={e => setAdminData({ ...adminData, password: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Confirm Password</label>
                  <input type="password" className={inputCls} placeholder="Repeat" value={adminData.confirmPassword}
                    onChange={e => setAdminData({ ...adminData, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className={labelCls}>Admin Registration Code</label>
                <input type="password" className={inputCls} placeholder="Provided by institution" value={adminData.adminCode}
                  onChange={e => setAdminData({ ...adminData, adminCode: e.target.value })} required />
                <p className="text-xs text-gray-400 mt-1">Code: EVENTVISTA_ADMIN_2024 (dev mode)</p>
              </div>
              <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 transition shadow-lg disabled:opacity-60">
                {loading ? 'Creating Admin Account...' : 'Create Admin Account'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          <Link to="/" className="hover:text-white transition"><span className="inline-flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-left"><polyline points="15 18 9 12 15 6"></polyline></svg> Back to Home</span></Link>
        </p>
      </div>
    </div>
  );
}
