import { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import { Activity, Users, Check } from 'lucide-react';
import { eventService } from '../services/eventService';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await eventService.getEventStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  // Bar Chart - Events by Department
  const departmentData = {
    labels: stats?.eventsByDepartment.map(d => d._id) || [],
    datasets: [{
      label: 'Events Count',
      data: stats?.eventsByDepartment.map(d => d.count) || [],
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 1
    }]
  };

  // Pie Chart - Events by Type
  const typeData = {
    labels: stats?.eventsByType.map(t => t._id) || [],
    datasets: [{
      data: stats?.eventsByType.map(t => t.count) || [],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(236, 72, 153, 0.8)',
        'rgba(34, 197, 94, 0.8)'
      ],
      borderWidth: 2
    }]
  };

  // Line Chart - Events Over Time
  const timeData = {
    labels: stats?.eventsOverTime.map(t => `${t._id.month}/${t._id.year}`) || [],
    datasets: [{
      label: 'Events',
      data: stats?.eventsOverTime.map(t => t.count) || [],
      borderColor: 'rgba(139, 92, 246, 1)',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Events"
            value={stats?.totalEvents || 0}
            icon={Activity}
            color="from-sky-500 to-indigo-500"
          />
          <StatCard
            title="Total Participants"
            value={stats?.totalParticipants || 0}
            icon={Users}
            color="from-violet-500 to-purple-600"
          />
          <StatCard
            title="Total Attendance"
            value={stats?.totalAttendance || 0}
            icon={Check}
            color="from-emerald-500 to-green-500"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Events by Department</h2>
            <div className="h-80">
              <Bar data={departmentData} options={chartOptions} />
            </div>
          </div>

          {/* Pie Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Event Types Distribution</h2>
            <div className="h-80">
              <Pie data={typeData} options={chartOptions} />
            </div>
          </div>

          {/* Line Chart */}
          <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Events Over Time</h2>
            <div className="h-80">
              <Line data={timeData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
