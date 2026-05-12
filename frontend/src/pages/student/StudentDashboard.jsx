import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  LineElement, PointElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import EventCard from '../../components/EventCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { CalendarDays, CheckCircle2, Clock3, Trophy, ClipboardList } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, LineElement, PointElement, Title, Tooltip, Legend);

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registerForm, setRegisterForm] = useState({
    contactNumber: '',
    yearOfStudy: '',
    additionalInfo: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eventsRes, regsRes, myEventsRes] = await Promise.all([
        eventService.getEvents({ upcoming: true, status: 'approved' }),
        eventService.getMyRegistrations(),
        eventService.getMyEvents(),
      ]);
      setUpcomingEvents(eventsRes.data.events?.slice(0, 3) || []);
      setMyRegs(regsRes.data.registrations || []);
      setMyEvents(myEventsRes.data.events || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (eventId) => {
    const event = upcomingEvents.find(item => item._id === eventId);
    if (!event) {
      toast.error('Event not found');
      return;
    }

    setSelectedEvent(event);
    setRegisterForm({
      contactNumber: user?.contactNumber || '',
      yearOfStudy: '',
      additionalInfo: '',
    });
    setShowRegisterModal(true);
  };

  const submitRegistration = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;

    try {
      await eventService.registerForEvent(selectedEvent._id, registerForm);
      toast.success('Registered successfully');
      setShowRegisterModal(false);
      setSelectedEvent(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleCancelReg = async (eventId) => {
    try {
      await eventService.cancelRegistration(eventId);
      toast.success('Registration cancelled');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  const registeredEventIds = new Set(myRegs.map(r => r.event?._id));
  const pendingCount = myEvents.filter(e => e.status === 'pending').length;
  const approvedCount = myEvents.filter(e => e.status === 'approved').length;

  // Doughnut chart: event status breakdown
  const doughnutData = {
    labels: ['Approved', 'Pending', 'Rejected'],
    datasets: [{
      data: [approvedCount, pendingCount, myEvents.filter(e => e.status === 'rejected').length],
      backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
      borderWidth: 0,
    }]
  };

  if (loading) return <Layout pageTitle="Student Dashboard"><LoadingSpinner /></Layout>;

  return (
    <Layout pageTitle="Student Dashboard">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-sky-700 to-indigo-700 rounded-2xl p-6 mb-6 text-white shadow-lg animate-fade-in">
        <h2 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}</h2>
        <p className="text-sky-100 text-sm mt-1">{user?.department} Department • Student ID: {user?.registerNumber}</p>
        <div className="flex gap-3 mt-4">
          <button onClick={() => navigate('/student/create-event')} className="px-5 py-2.5 bg-white text-sky-700 rounded-xl font-semibold text-sm hover:bg-slate-100 transition">
            + Create Event
          </button>
          <button onClick={() => navigate('/student/events')} className="px-5 py-2.5 bg-white/20 text-white rounded-xl font-semibold text-sm hover:bg-white/30 transition border border-white/30">
            Browse Events
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Events Created" value={myEvents.length} icon={CalendarDays} color="from-blue-500 to-sky-600" />
        <StatCard title="Registered" value={myRegs.length} icon={CheckCircle2} color="from-emerald-500 to-teal-600" />
        <StatCard title="Pending Review" value={pendingCount} icon={Clock3} color="from-amber-500 to-orange-500" />
        <StatCard title="Approved" value={approvedCount} icon={Trophy} color="from-indigo-500 to-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Upcoming Events */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Upcoming Events</h3>
            <button onClick={() => navigate('/student/events')} className="text-sm text-sky-700 hover:underline">View all</button>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-slate-500 border border-slate-200 dark:border-slate-700">
              <div className="flex justify-center mb-3"><CalendarDays size={34} className="text-slate-400" /></div>
              <p>No upcoming events. Check back soon.</p>
              <button onClick={() => navigate('/student/create-event')} className="mt-4 px-5 py-2 bg-sky-700 text-white rounded-xl text-sm hover:bg-sky-800 transition">
                Create an Event
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.map(event => (
                <EventCard
                  key={event._id} event={event}
                  onRegister={handleRegister} onCancelReg={handleCancelReg}
                  isRegistered={registeredEventIds.has(event._id)}
                  isOwner={event.createdBy?._id === user?.id}
                />
              ))}
            </div>
          )}
        </div>

        {/* Event Status Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">My Events Status</h3>
          {myEvents.length > 0 ? (
            <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } } } }} />
          ) : (
            <div className="text-center py-8 text-slate-400 text-sm">No events created yet</div>
          )}
          <div className="mt-4 space-y-2">
            {[['Approved', approvedCount, 'bg-green-500'], ['Pending', pendingCount, 'bg-yellow-500'], ['Rejected', myEvents.filter(e => e.status === 'rejected').length, 'bg-red-500']].map(([l, v, c]) => (
              <div key={l} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${c}`} /><span className="text-slate-600 dark:text-slate-400">{l}</span></div>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Registrations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">My Registrations</h3>
          <button onClick={() => navigate('/student/my-events')} className="text-sm text-sky-700 hover:underline">View all</button>
        </div>
        {myRegs.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-slate-500 border border-slate-200 dark:border-slate-700">
            <div className="flex justify-center mb-3"><ClipboardList size={34} className="text-slate-400" /></div>
            <p>You have not registered for any events yet.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    {['Event', 'Date', 'Venue', 'Status'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {myRegs.slice(0, 5).map(reg => (
                    <tr key={reg._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{reg.event?.title || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{reg.event?.date ? new Date(reg.event.date).toLocaleDateString() : '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{reg.event?.venue || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${reg.attendanceStatus === 'attended' ? 'bg-green-100 text-green-700' : reg.attendanceStatus === 'absent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {reg.attendanceStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showRegisterModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-700 p-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Register for Event</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{selectedEvent.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ×
              </button>
            </div>

            <form onSubmit={submitRegistration} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                  <input
                    value={user?.name || ''}
                    disabled
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-3 text-sm text-slate-600 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                  <input
                    value={user?.department || ''}
                    disabled
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-3 text-sm text-slate-600 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Contact Number</label>
                  <input
                    type="tel"
                    required
                    value={registerForm.contactNumber}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, contactNumber: e.target.value }))}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Year of Study</label>
                  <select
                    required
                    value={registerForm.yearOfStudy}
                    onChange={(e) => setRegisterForm((prev) => ({ ...prev, yearOfStudy: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="">Select year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="PG">PG</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Additional Info</label>
                <textarea
                  rows="3"
                  value={registerForm.additionalInfo}
                  onChange={(e) => setRegisterForm((prev) => ({ ...prev, additionalInfo: e.target.value }))}
                  placeholder="Optional notes"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:opacity-90"
                >
                  Confirm Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
