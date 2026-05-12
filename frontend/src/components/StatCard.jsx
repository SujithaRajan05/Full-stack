import React from 'react';

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'from-sky-500 to-indigo-500',
  subtitle,
  trend
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-200 dark:border-slate-700 overflow-hidden relative group">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-full translate-x-8 -translate-y-8 group-hover:opacity-20 transition`} />
      <div className="flex items-start justify-between relative">
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-slate-100 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <p className={`text-xs font-semibold mt-2 ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {trend >= 0 ? '+' : '-'} {Math.abs(trend)}% this month
            </p>
          )}
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center text-white shadow-md`}>
          {Icon ? <Icon size={20} strokeWidth={2.2} /> : null}
        </div>
      </div>
    </div>
  );
}

