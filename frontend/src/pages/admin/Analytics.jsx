import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  LineElement, PointElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { User, List, Check, Clock, ClipboardList } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, LineElement, PointElement, Title, Tooltip, Legend);

const DEPT_COLORS = ['#8B5CF6','#6366F1','#3B82F6','#06B6D4','#10B981','#F59E0B','#EF4444','#EC4899'];
const TYPE_COLORS = ['#8B5CF6','#3B82F6','#10B981','#F59E0B','#EF4444','#EC4899'];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboardStats()
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout pageTitle="Analytics"><LoadingSpinner /></Layout>;

  const deptStats = stats?.deptStats || [];
  const byType = stats?.byType || [];
  const monthlyRegs = stats?.monthlyRegistrations || [];
  const topEvents = stats?.topEvents || [];

  const barData = {
    labels: deptStats.map(d => d._id),
    datasets: [{
      label: 'Registrations',
      data: deptStats.map(d => d.registrations),
      backgroundColor: DEPT_COLORS,
      borderRadius: 8,
    }],
  };

  const eventsBarData = {
    labels: deptStats.map(d => d._id),
    datasets: [{
      label: 'Events Created',
      data: deptStats.map(d => d.events || 0),
      backgroundColor: DEPT_COLORS.map(c => c + '99'),
      borderColor: DEPT_COLORS,
      borderWidth: 2,
      borderRadius: 8,
    }],
  };

  const doughnutData = {
    labels: byType.map(t => t._id?.charAt(0).toUpperCase() + t._id?.slice(1)),
    datasets: [{
      data: byType.map(t => t.count),
      backgroundColor: TYPE_COLORS,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const lineData = {
    labels: monthlyRegs.map(m => `${String(m._id?.month).padStart(2,'0')}/${m._id?.year}`),
    datasets: [{
      label: 'Registrations',
      data: monthlyRegs.map(m => m.count),
      borderColor: '#8B5CF6',
      backgroundColor: 'rgba(139,92,246,0.15)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#8B5CF6',
      pointRadius: 5,
    }],
  };

  const chartOpts = (title) => ({
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 11 } } },
    },
  });

  return (
    <Layout pageTitle="Analytics">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard title="Students" value={stats?.totalStudents || 0} icon={User} color="from-violet-500 to-purple-600" />
        <StatCard title="Total Events" value={stats?.totalEvents || 0} icon={List} color="from-blue-500 to-cyan-600" />
        <StatCard title="Approved" value={stats?.approvedEvents || 0} icon={Check} color="from-green-500 to-emerald-600" />
        <StatCard title="Pending" value={stats?.pendingEvents || 0} icon={Clock} color="from-yellow-500 to-orange-500" />
        <StatCard title="Registrations" value={stats?.totalRegistrations || 0} icon={ClipboardList} color="from-pink-500 to-rose-600" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-1">Registrations by Department</h3>
          <p className="text-xs text-gray-400 mb-4">Total student participations per department</p>
          {deptStats.length > 0 ? <Bar data={barData} options={chartOpts()} /> : <div className="text-center py-10 text-gray-400">No data</div>}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-1">Events by Type</h3>
          <p className="text-xs text-gray-400 mb-4">Distribution of event categories</p>
          {byType.length > 0 ? (
            <div>
              <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 14, font: { size: 10 } } } } }} />
              <div className="mt-3 grid grid-cols-2 gap-1">
                {byType.map((t, i) => (
                  <div key={t._id} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: TYPE_COLORS[i % TYPE_COLORS.length] }} />
                    <span className="capitalize truncate">{t._id}</span>
                    <span className="ml-auto font-bold text-gray-700 dark:text-gray-200">{t.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="text-center py-10 text-gray-400">No data</div>}
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700 mb-6">
        <h3 className="text-base font-bold text-gray-800 dark:text-white mb-1">Monthly Registration Trend</h3>
        <p className="text-xs text-gray-400 mb-4">How many students registered for events each month</p>
        {monthlyRegs.length > 0 ? (
          <Line data={lineData} options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false } },
              y: { grid: { color: 'rgba(0,0,0,0.04)' }, beginAtZero: true },
            },
          }} />
        ) : <div className="text-center py-10 text-gray-400">Not enough data yet</div>}
      </div>

      {/* Events Created by Dept + Top Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-1">Events Created by Department</h3>
          <p className="text-xs text-gray-400 mb-4">Which departments are most active in creating events</p>
          {deptStats.length > 0 ? <Bar data={eventsBarData} options={chartOpts()} /> : <div className="text-center py-10 text-gray-400">No data</div>}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
          <h3 className="text-base font-bold text-gray-800 dark:text-white mb-1">Top Events</h3>
          <p className="text-xs text-gray-400 mb-4">Most popular events by registrations</p>
          {topEvents.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No data</div>
          ) : (
            <div className="space-y-3">
              {topEvents.map((ev, idx) => (
                <div key={ev._id} className="flex items-center gap-3">
                  <span className="text-lg">{['🥇','🥈','🥉'][idx] || `#${idx+1}`}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{ev.title}</p>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                      <div className="h-1.5 rounded-full bg-purple-500" style={{ width: `${Math.min(100, (ev.registrations / (topEvents[0]?.registrations || 1)) * 100)}%` }} />
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-200 flex-shrink-0">{ev.registrations}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
