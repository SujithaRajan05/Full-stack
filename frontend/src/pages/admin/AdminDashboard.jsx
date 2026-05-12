import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  LineElement, PointElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { eventService } from '../../services/eventService';
import toast from 'react-hot-toast';
import { CalendarCheck2, Clock3, School, UsersRound } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, LineElement, PointElement, Title, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: { x: { grid: { display: false } }, y: { grid: { color: '#f0f0f0' } } },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, eventsRes] = await Promise.all([
        adminService.getDashboardStats(),
        eventService.getEvents({ status: 'pending' }),
      ]);
      setStats(statsRes.data);
      setPendingEvents(eventsRes.data.events?.slice(0, 5) || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (eventId, action) => {
    setApproving(eventId);
    try {
      await eventService.approveEvent(eventId, { action });
      toast.success(`Event ${action}d successfully`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} event`);
    } finally {
      setApproving(null);
    }
  };

  if (loading) return <Layout pageTitle="Admin Dashboard"><LoadingSpinner /></Layout>;

  const deptStats = stats?.deptStats || [];
  const byType = stats?.byType || [];
  const monthlyRegs = stats?.monthlyRegistrations || [];

  const barData = {
    labels: deptStats.map(d => d._id),
    datasets: [{
      data: deptStats.map(d => d.registrations),
      backgroundColor: ['#8B5CF6','#6366F1','#3B82F6','#06B6D4','#10B981','#F59E0B','#EF4444','#EC4899'],
      borderRadius: 8,
    }],
  };

  const doughnutData = {
    labels: byType.map(t => t._id?.charAt(0).toUpperCase() + t._id?.slice(1)),
    datasets: [{
      data: byType.map(t => t.count),
      backgroundColor: ['#8B5CF6','#3B82F6','#10B981','#F59E0B','#EF4444','#EC4899'],
      borderWidth: 0,
    }],
  };

  const lineData = {
    labels: monthlyRegs.map(m => `${m._id?.month}/${m._id?.year}`),
    datasets: [{
      data: monthlyRegs.map(m => m.count),
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139,92,246,0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  return (
    <Layout pageTitle="Admin Dashboard">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={UsersRound} color="from-indigo-500 to-blue-600" />
        <StatCard title="Total Events" value={stats?.totalEvents || 0} icon={School} color="from-sky-500 to-cyan-600" />
        <StatCard title="Pending Approval" value={stats?.pendingEvents || 0} icon={Clock3} color="from-amber-500 to-orange-500" />
        <StatCard title="Total Registrations" value={stats?.totalRegistrations || 0} icon={CalendarCheck2} color="from-emerald-500 to-teal-600" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-4">Registrations by Department</h3>
          {deptStats.length > 0 ? <Bar data={barData} options={chartOptions} /> : <div className="text-center py-10 text-gray-400">No data</div>}
        </div>

        {/* Doughnut */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-4">Events by Type</h3>
          {byType.length > 0 ? (
            <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 12, font: { size: 11 } } } } }} />
          ) : <div className="text-center py-10 text-gray-400">No data</div>}
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700 mb-6">
        <h3 className="text-base font-bold text-gray-800 dark:text-white mb-4">Monthly Registration Trend</h3>
        {monthlyRegs.length > 0 ? (
          <Line data={lineData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
        ) : <div className="text-center py-10 text-gray-400">No data yet</div>}
      </div>

      {/* Pending Events */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 dark:text-white">Pending Approval</h3>
          {pendingEvents.length > 0 && (
            <button onClick={() => navigate('/admin/events')} className="text-sm text-sky-700 hover:underline">View all</button>
          )}
        </div>
        {pendingEvents.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-sm font-medium mb-2">No pending events</div>
            <p className="text-sm">No pending events — all caught up!</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                {['Event', 'By', 'Department', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {pendingEvents.map(event => (
                <tr key={event._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <td className="px-4 py-3 text-sm font-semibold text-gray-800 dark:text-white">{event.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{event.createdBy?.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{event.department}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{new Date(event.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button disabled={approving === event._id} onClick={() => handleApprove(event._id, 'approve')}
                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-semibold hover:bg-green-200 transition disabled:opacity-50">Approve</button>
                      <button disabled={approving === event._id} onClick={() => handleApprove(event._id, 'reject')}
                        className="px-3 py-1.5 bg-red-100 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-200 transition disabled:opacity-50">Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
