import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { DEPARTMENTS, getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState(null);
  const [removeConfirm, setRemoveConfirm] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (department) params.department = department;
      const res = await adminService.getStudents(params);
      setStudents(res.data.students || []);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search, department, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);
  useEffect(() => { setPage(1); }, [search, department]);

  const handleToggleBlock = async (student) => {
    setActionLoading(student._id);
    try {
      const res = await adminService.toggleBlockStudent(student._id);
      toast.success(res.data.message);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async () => {
    if (!removeConfirm) return;
    try {
      await adminService.removeStudent(removeConfirm._id);
      toast.success('Student removed');
      setRemoveConfirm(null);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Remove failed');
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminService.exportData('students');
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'students.csv'; a.click();
      toast.success('Export downloaded');
    } catch { toast.error('Export failed'); }
  };

  return (
    <Layout pageTitle="Student Management">
      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-6 shadow-md border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or register number…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <select value={department} onChange={e => setDepartment(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400">
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <button onClick={handleExport} className="px-4 py-2.5 bg-green-100 text-green-700 rounded-xl text-sm font-semibold hover:bg-green-200 transition whitespace-nowrap">
            ⬇ Export CSV
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">{students.length} students on this page</p>
      </div>

      {loading ? <LoadingSpinner /> : students.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-4xl mb-3">👥</div>
          <p>No students found</p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    {['Student', 'Reg. No.', 'Department', 'Events', 'Registrations', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {students.map(s => (
                    <tr key={s._id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${s.isBlocked ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {getInitials(s.name)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{s.name}</p>
                            <p className="text-xs text-gray-400">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm font-mono text-gray-600 dark:text-gray-300">{s.registerNumber}</td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{s.department}</td>
                      <td className="px-4 py-4 text-sm text-center text-gray-600 dark:text-gray-300">{s.eventsCreated || 0}</td>
                      <td className="px-4 py-4 text-sm text-center text-gray-600 dark:text-gray-300">{s.registrationCount || 0}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${s.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {s.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1.5">
                          <button onClick={() => setSelectedStudent(s)} className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-200 transition">
                            View
                          </button>
                          <button disabled={actionLoading === s._id} onClick={() => handleToggleBlock(s)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${s.isBlocked ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'}`}>
                            {s.isBlocked ? 'Unblock' : 'Block'}
                          </button>
                          <button onClick={() => setRemoveConfirm(s)} className="px-3 py-1.5 bg-red-100 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-200 transition">
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700 transition">← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={`w-10 h-10 rounded-xl text-sm font-semibold ${p === page ? 'bg-purple-600 text-white' : 'border hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>{p}</button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700 transition">Next →</button>
            </div>
          )}
        </>
      )}

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedStudent(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                {getInitials(selectedStudent.name)}
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">{selectedStudent.name}</h3>
              <p className="text-sm text-gray-400">{selectedStudent.email}</p>
            </div>
            <div className="space-y-2 text-sm">
              {[
                ['Register No.', selectedStudent.registerNumber],
                ['Department', selectedStudent.department],
                ['Events Created', selectedStudent.eventsCreated || 0],
                ['Registrations', selectedStudent.registrationCount || 0],
                ['Status', selectedStudent.isBlocked ? 'Blocked' : 'Active'],
                ['Last Login', selectedStudent.lastLogin ? new Date(selectedStudent.lastLogin).toLocaleDateString() : 'Never'],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">{l}</span>
                  <span className="font-semibold text-gray-800 dark:text-white">{v}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setSelectedStudent(null)} className="w-full mt-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition">Close</button>
          </div>
        </div>
      )}

      {/* Remove Confirm */}
      {removeConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Remove Student?</h3>
            <p className="text-sm text-gray-500 mb-4">This will permanently remove <span className="font-semibold text-gray-700 dark:text-gray-200">{removeConfirm.name}</span> and all their data.</p>
            <div className="flex gap-3">
              <button onClick={() => setRemoveConfirm(null)} className="flex-1 py-2.5 rounded-xl border text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleRemove} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">Remove</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
