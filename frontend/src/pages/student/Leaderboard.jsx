import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Award, Building2, CalendarRange, CheckCircle2, Clock3, Medal, Trophy, Users } from 'lucide-react';

const MEDALS = [Trophy, Medal, Award];

export default function Leaderboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await eventService.getLeaderboard();
        setStats(res.data);
      } catch (err) {
        const message = err?.response?.data?.message || 'Failed while browsing leaderboard';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) return <Layout pageTitle="Leaderboard"><LoadingSpinner /></Layout>;

  const deptStats = stats?.deptStats || [];
  const topStudents = stats?.topStudents || [];
  const maxRegistrations = deptStats.length > 0 ? Math.max(...deptStats.map(d => d.registrations)) : 1;

  return (
    <Layout pageTitle="Leaderboard">
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-6 mb-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Trophy size={24} /> Department Leaderboard</h2>
        <p className="text-amber-100 text-sm mt-1">Rankings based on event participation and activity</p>
      </div>

      {error ? (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Department Rankings</h3>
            <p className="text-xs text-slate-400 mt-0.5">By total event registrations</p>
          </div>
          {deptStats.length === 0 ? (
            <div className="text-center py-12 text-slate-400">No data available</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {deptStats.map((dept, idx) => {
                const isMyDept = dept._id === user?.department;
                const pct = Math.round((dept.registrations / maxRegistrations) * 100);
                const MedalIcon = MEDALS[idx];
                return (
                  <div key={dept._id} className={`px-6 py-4 flex items-center gap-4 ${isMyDept ? 'bg-sky-50 dark:bg-sky-950/40' : ''}`}>
                    <div className="w-8 text-center text-base font-bold text-slate-500">
                      {idx < 3 && MedalIcon ? <MedalIcon size={18} className="mx-auto text-amber-500" /> : <span>#{idx + 1}</span>}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-sm font-semibold ${isMyDept ? 'text-sky-700 dark:text-sky-300' : 'text-slate-800 dark:text-slate-100'}`}>
                          {dept._id} {isMyDept && <span className="text-xs font-normal text-sky-500 ml-1">(Your department)</span>}
                        </span>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{dept.registrations}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                        <div className={`h-2 rounded-full transition-all duration-500 ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-orange-400' : 'bg-sky-500'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>{dept.students || 0} students</span>
                        <span>{dept.registrations || 0} registrations</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Top Students</h3>
              <p className="text-xs text-slate-400 mt-0.5">Most active participants</p>
            </div>
            {topStudents.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">No data available</div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {topStudents.slice(0, 5).map((s, idx) => {
                  const isMe = s._id === user?.id;
                  const MedalIcon = MEDALS[idx];
                  return (
                    <div key={s._id} className={`px-5 py-3 flex items-center gap-3 ${isMe ? 'bg-sky-50 dark:bg-sky-950/40' : ''}`}>
                      <div className="text-lg text-slate-400">{idx < 3 && MedalIcon ? <MedalIcon size={18} className="text-amber-500" /> : <span className="text-sm font-bold">#{idx + 1}</span>}</div>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {s.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${isMe ? 'text-sky-700 dark:text-sky-300' : 'text-slate-800 dark:text-slate-100'}`}>
                          {s.name} {isMe && '(You)'}
                        </p>
                        <p className="text-xs text-slate-400">{s.department}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{s.registrations}</p>
                        <p className="text-xs text-slate-400">events</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              {[
                { label: 'Total Departments', value: deptStats.length, icon: Building2 },
                { label: 'Total Registrations', value: deptStats.reduce((s, d) => s + d.registrations, 0), icon: CalendarRange },
                { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users },
                { label: 'Active Events', value: stats?.approvedEvents || 0, icon: CheckCircle2 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
                    {Icon ? <Icon size={14} /> : null}
                    {label}
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
