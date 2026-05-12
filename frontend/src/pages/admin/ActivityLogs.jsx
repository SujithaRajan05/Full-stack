import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

const ACTION_LABELS = {
  approve_event: { label: 'Approved Event', color: 'bg-green-100 text-green-700' },
  reject_event: { label: 'Rejected Event', color: 'bg-red-100 text-red-700' },
  delete_event: { label: 'Deleted Event', color: 'bg-red-100 text-red-700' },
  edit_event: { label: 'Edited Event', color: 'bg-blue-100 text-blue-700' },
  suspend_event: { label: 'Suspended Event', color: 'bg-yellow-100 text-yellow-700' },
  remove_student: { label: 'Removed Student', color: 'bg-red-100 text-red-700' },
  block_student: { label: 'Blocked Student', color: 'bg-orange-100 text-orange-700' },
  unblock_student: { label: 'Unblocked Student', color: 'bg-green-100 text-green-700' },
  complete_event: { label: 'Completed Event', color: 'bg-purple-100 text-purple-700' },
  export_report: { label: 'Exported Report', color: 'bg-gray-100 text-gray-700' },
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionFilter, setActionFilter] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (actionFilter) params.action = actionFilter;
      const res = await adminService.getActivityLogs(params);
      setLogs(res.data.logs || []);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);
  useEffect(() => { setPage(1); }, [actionFilter]);

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  return (
    <Layout pageTitle="Activity Logs">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-6 shadow-md border border-gray-100 dark:border-gray-700">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActionFilter('')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${!actionFilter ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
            All
          </button>
          {Object.entries(ACTION_LABELS).map(([key, { label, color }]) => (
            <button key={key} onClick={() => setActionFilter(key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${actionFilter === key ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : logs.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-4xl mb-3">📜</div>
          <p>No activity logs found</p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden mb-4">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  {['Admin', 'Action', 'Target', 'Details', 'Time'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {logs.map(log => {
                  const meta = ACTION_LABELS[log.action] || { label: log.action, color: 'bg-gray-100 text-gray-700' };
                  return (
                    <tr key={log._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {log.admin?.name?.charAt(0).toUpperCase() || 'A'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{log.admin?.name || 'Admin'}</p>
                            <p className="text-xs text-gray-400">{log.admin?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${meta.color}`}>{meta.label}</span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-gray-700 dark:text-gray-300">{log.targetName || '-'}</p>
                        <p className="text-xs text-gray-400 capitalize">{log.targetType}</p>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                        {log.details ? <span className="truncate block max-w-[200px]" title={log.details}>{log.details}</span> : '-'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatTime(log.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
    </Layout>
  );
}
