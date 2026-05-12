import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { eventService } from '../../services/eventService';
import { adminService } from '../../services/adminService';
import { formatDate, statusColors, eventTypeColors } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Ban, Check, Clock3, Download, Play, Search, ShieldCheck, Trash2, X } from 'lucide-react';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'completed', label: 'Completed' },
];

export default function EventManagement() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await eventService.getEvents(params);
      setEvents(res.data.events || []);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);
  useEffect(() => { setPage(1); }, [statusFilter, search]);

  const handleAction = async (eventId, action, extra = {}) => {
    setActionLoading(eventId + action);
    try {
      await eventService.approveEvent(eventId, { action, ...extra });
      toast.success(`Event ${action}d`);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) { toast.error('Please provide a rejection reason'); return; }
    await handleAction(rejectModal._id, 'reject', { reason: rejectionReason });
    setRejectModal(null); setRejectionReason('');
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await eventService.deleteEvent(deleteConfirm._id);
      toast.success('Event deleted');
      setDeleteConfirm(null);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminService.exportData('events');
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'events.csv'; a.click();
      toast.success('Export downloaded');
    } catch { toast.error('Export failed'); }
  };

  const ActionBtn = ({ label, onClick, color, disabled }) => (
    <button disabled={disabled} onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${color}`}>
      {label}
    </button>
  );

  return (
    <Layout pageTitle="Event Management">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 mb-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Search size={16} /></span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {STATUS_TABS.map(s => (
              <button key={s.value} onClick={() => setStatusFilter(s.value)}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition ${statusFilter === s.value ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                {s.label}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="px-4 py-2.5 bg-emerald-100 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-200 transition whitespace-nowrap inline-flex items-center gap-2">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? <LoadingSpinner /> : events.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-4xl mb-3 inline-flex"><ShieldCheck size={32} className="mx-auto text-slate-400" /></div>
          <p>No events found</p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    {['Event', 'Type', 'Created By', 'Date', 'Participants', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {events.map(event => {
                    const isLoading = actionLoading?.startsWith(event._id);
                    return (
                      <tr key={event._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                        <td className="px-4 py-4">
                          <p className="text-sm font-semibold text-gray-800 dark:text-white max-w-xs truncate">{event.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{event.venue}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-semibold ${eventTypeColors[event.eventType] || 'bg-gray-100 text-gray-600'}`}>
                            {event.eventType}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{event.createdBy?.name || 'N/A'}</td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(event.date)}</td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{event.registeredCount || 0}/{event.maxParticipants}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusColors[event.status] || 'bg-gray-100 text-gray-600'}`}>
                            {event.status}
                          </span>
                          {event.status === 'rejected' && event.rejectionReason && (
                            <p className="text-xs text-red-400 mt-1 max-w-[150px] truncate" title={event.rejectionReason}>"{event.rejectionReason}"</p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {event.status === 'pending' && (
                              <>
                                <ActionBtn label="✓ Approve" color="bg-green-100 text-green-700 hover:bg-green-200" disabled={isLoading} onClick={() => handleAction(event._id, 'approve')} />
                                <ActionBtn label="Reject" color="bg-red-100 text-red-600 hover:bg-red-200" disabled={isLoading} onClick={() => setRejectModal(event)} />
                              </>
                            )}
                            {event.status === 'approved' && (
                              <>
                                <ActionBtn label="Suspend" color="bg-yellow-100 text-yellow-700 hover:bg-yellow-200" disabled={isLoading} onClick={() => handleAction(event._id, 'suspend')} />
                                <ActionBtn label="Complete" color="bg-blue-100 text-blue-700 hover:bg-blue-200" disabled={isLoading} onClick={() => handleAction(event._id, 'complete')} />
                              </>
                            )}
                            {event.status === 'suspended' && (
                              <ActionBtn label="Restore" color="bg-green-100 text-green-700 hover:bg-green-200" disabled={isLoading} onClick={() => handleAction(event._id, 'approve')} />
                            )}
                            <button disabled={isLoading} onClick={() => setDeleteConfirm(event)} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-600">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">Reject Event</h3>
            <p className="text-sm text-gray-500 mb-4">"{rejectModal.title}"</p>
            <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} placeholder="Provide a reason for rejection…" rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400 resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(null); setRejectionReason(''); }} className="flex-1 py-2.5 rounded-xl border text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleReject} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">Reject Event</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Delete Event?</h3>
            <p className="text-sm text-gray-500 mb-4">This will permanently delete "{deleteConfirm.title}" and all associated registrations.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">Delete</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
