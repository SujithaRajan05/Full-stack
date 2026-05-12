import React from 'react';
import { CalendarDays, MapPin, UserRound } from 'lucide-react';
import { formatDate, eventTypeColors, statusColors, truncate } from '../utils/helpers';

export default function EventCard({ event, onRegister, onCancelReg, isRegistered, isOwner, showActions = true }) {
  const remaining = event.maxParticipants - event.registeredCount;
  const progress = Math.min(100, (event.registeredCount / event.maxParticipants) * 100);
  const deadlinePassed = new Date() > new Date(event.registrationDeadline);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-slate-200 dark:border-slate-700">
      {/* Poster / Color Header */}
      {event.posterImage ? (
        <div className="h-40 overflow-hidden">
          <img src={event.posterImage} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      ) : (
        <div className={`h-2 ${
          event.eventType === 'technical' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
          event.eventType === 'cultural' ? 'bg-gradient-to-r from-pink-500 to-rose-500' :
          event.eventType === 'workshop' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
          event.eventType === 'hackathon' ? 'bg-gradient-to-r from-purple-500 to-violet-500' :
          event.eventType === 'sports' ? 'bg-gradient-to-r from-orange-500 to-amber-500' :
          'bg-gradient-to-r from-yellow-500 to-orange-400'
        }`} />
      )}

      <div className="p-5">
        {/* Tags row */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${eventTypeColors[event.eventType] || 'bg-gray-100 text-gray-600'}`}>
            {event.eventType}
          </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {event.department}
          </span>
          {event.status && (
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ml-auto ${statusColors[event.status] || ''}`}>
              {event.status}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1 line-clamp-1">{event.title}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 mb-3">{truncate(event.description, 100)}</p>

        {/* Info */}
        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CalendarDays size={14} />
            <span>{formatDate(event.date)} {event.time && `• ${event.time}`}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <MapPin size={14} />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <UserRound size={14} />
            <span>By {event.createdBy?.name || 'Unknown'}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>{event.registeredCount} registered</span>
            <span>{remaining} seats left</span>
          </div>
          <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${progress >= 90 ? 'bg-red-500' : progress >= 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2">
            {isOwner ? (
              <span className="text-xs text-slate-400 italic">Your event</span>
            ) : isRegistered ? (
              <button
                onClick={() => onCancelReg?.(event._id)}
                className="flex-1 py-2 text-xs font-semibold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition"
              >
                Cancel Registration
              </button>
            ) : (
              <button
                onClick={() => onRegister?.(event._id)}
                disabled={deadlinePassed || remaining === 0 || event.status !== 'approved'}
                className="flex-1 py-2 text-xs font-semibold bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {remaining === 0 ? 'Event Full' : deadlinePassed ? 'Deadline Over' : 'Register'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
