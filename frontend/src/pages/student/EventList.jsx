import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import EventCard from '../../components/EventCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { eventService } from '../../services/eventService';
import { DEPARTMENTS, EVENT_TYPES } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Search, SlidersHorizontal, XCircle, X } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: '', label: 'All Events' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending', label: 'Pending' },
];

export default function EventList() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [eventType, setEventType] = useState('');
  const [upcoming, setUpcoming] = useState(false);
  const [sortBy, setSortBy] = useState('date');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');
  const [registerModal, setRegisterModal] = useState(null);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    contactNumber: '',
    yearOfStudy: '',
    additionalInfo: '',
  });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { status: 'approved', page, limit: 9 };
      if (search) params.search = search;
      if (department) params.department = department;
      if (eventType) params.eventType = eventType;
      if (upcoming) params.upcoming = true;
      if (sortBy) {
        params.sortBy = sortBy;
        params.sortOrder = sortBy === 'date' ? 'asc' : 'desc';
      }

      const [eventsRes, regsRes] = await Promise.all([
        eventService.getEvents(params),
        eventService.getMyRegistrations(),
      ]);
      setEvents(eventsRes.data.events || []);
      setTotalPages(eventsRes.data.totalPages || 1);
      setMyRegs(regsRes.data.registrations || []);
      setErrorMessage('');
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to load events';
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [search, department, eventType, upcoming, sortBy, page]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  useEffect(() => { setPage(1); }, [search, department, eventType, upcoming, sortBy]);

  const registeredEventIds = new Set(myRegs.map(r => r.event?._id));

  const handleRegister = (eventId) => {
    setRegisterForm({ contactNumber: '', yearOfStudy: '', additionalInfo: '' });
    setRegisterModal(eventId);
  };

  const submitRegistration = async (e) => {
    e.preventDefault();
    if (!registerModal) return;

    if (!registerForm.contactNumber.trim()) {
      toast.error('Contact number is required');
      return;
    }
    if (!registerForm.yearOfStudy.trim()) {
      toast.error('Year of study is required');
      return;
    }

    try {
      setRegisterLoading(true);
      await eventService.registerForEvent(registerModal, {
        contactNumber: registerForm.contactNumber.trim(),
        yearOfStudy: registerForm.yearOfStudy.trim(),
        additionalInfo: registerForm.additionalInfo.trim(),
      });
      toast.success('Registered successfully');
      setRegisterModal(null);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleCancelReg = async (eventId) => {
    try {
      await eventService.cancelRegistration(eventId);
      toast.success('Registration cancelled');
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  const clearFilters = () => {
    setSearch(''); setDepartment(''); setEventType(''); setUpcoming(false); setPage(1);
  };

  const hasFilters = search || department || eventType || upcoming;

  return (
    <Layout pageTitle="Browse Events">
      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 mb-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Search size={16} /></span>
            <input
              type="text" placeholder="Search events…" value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <select value={department} onChange={e => setDepartment(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
            <option value="">All Departments</option>
            <option value="All">All (Open)</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={eventType} onChange={e => setEventType(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
            <option value="">All Types</option>
            {EVENT_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
            <option value="date">Sort by Date</option>
            <option value="createdAt">Sort by Latest</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
            <input type="checkbox" checked={upcoming} onChange={e => setUpcoming(e.target.checked)} className="rounded accent-sky-700" />
            Upcoming Only
          </label>
          {hasFilters && (
            <button onClick={clearFilters} className="px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition whitespace-nowrap flex items-center gap-1">
              <XCircle size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <SlidersHorizontal size={14} />
          {loading ? 'Loading…' : `${events.length} event${events.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {errorMessage ? (
        <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {errorMessage}
        </div>
      ) : null}

      {/* Events Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <div className="text-center py-20 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
          <div className="flex justify-center mb-4 text-slate-400"><Search size={40} /></div>
          <p className="text-lg font-medium">No events found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
          {hasFilters && <button onClick={clearFilters} className="mt-4 px-5 py-2 bg-sky-700 text-white rounded-xl text-sm hover:bg-sky-800 transition">Clear Filters</button>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {events.map(event => (
              <EventCard
                key={event._id} event={event}
                onRegister={handleRegister} onCancelReg={handleCancelReg}
                isRegistered={registeredEventIds.has(event._id)}
                isOwner={event.createdBy?._id === user?.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition ${p === page ? 'bg-sky-700 text-white' : 'border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                  {p}
                </button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {registerModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setRegisterModal(null)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Student Registration Details</h3>
              <button type="button" onClick={() => setRegisterModal(null)} className="text-slate-500 hover:text-slate-800 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitRegistration} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Contact Number *</label>
                <input
                  type="text"
                  value={registerForm.contactNumber}
                  onChange={e => setRegisterForm(prev => ({ ...prev, contactNumber: e.target.value }))}
                  placeholder="Enter your mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Year of Study *</label>
                <select
                  value={registerForm.yearOfStudy}
                  onChange={e => setRegisterForm(prev => ({ ...prev, yearOfStudy: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="">Select year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Additional Details</label>
                <textarea
                  rows={3}
                  value={registerForm.additionalInfo}
                  onChange={e => setRegisterForm(prev => ({ ...prev, additionalInfo: e.target.value }))}
                  placeholder="Skills, team preference, or other notes"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setRegisterModal(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                  Cancel
                </button>
                <button type="submit" disabled={registerLoading} className="flex-1 px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 transition disabled:opacity-60">
                  {registerLoading ? 'Submitting...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
