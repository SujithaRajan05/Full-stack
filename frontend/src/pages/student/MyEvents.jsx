import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { eventService } from '../../services/eventService';
import { formatDate, statusColors, eventTypeColors } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Ticket, ClipboardList, CalendarDays, MapPin, Smartphone, Star } from 'lucide-react';

const TABS = [
  { id: 'created', label: <div className="flex items-center gap-2"><Ticket size={16} /> <span>Events I Created</span></div> },
  { id: 'registered', label: <div className="flex items-center gap-2"><ClipboardList size={16} /> <span>Events I Registered</span></div> },
];

export default function MyEvents() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('created');
  const [myEvents, setMyEvents] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModal, setQrModal] = useState(null); // { qrCode, eventTitle }
  const [ratingModal, setRatingModal] = useState(null); // { eventId, eventTitle }
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [eventsRes, regsRes] = await Promise.all([
        eventService.getMyEvents(),
        eventService.getMyRegistrations(),
      ]);
      setMyEvents(eventsRes.data.events || []);
      setMyRegs(regsRes.data.registrations || []);
    } catch {
      toast.error('Failed to load your events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await eventService.deleteEvent(deleteConfirm._id);
      toast.success('Event deleted');
      setDeleteConfirm(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event');
    }
  };

  const handleRate = async () => {
    if (!rating) { toast.error('Please select a rating'); return; }
    try {
      await eventService.rateEvent(ratingModal.eventId, { rating, review });
      toast.success('Rating submitted!');
      setRatingModal(null); setRating(0); setReview('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  const StatusBadge = ({ status }) => (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusColors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );

  return (
    <Layout pageTitle="My Events">
      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-1.5 mb-6 shadow-md border border-gray-100 dark:border-gray-700 flex max-w-sm">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${tab === t.id ? 'bg-purple-600 text-white shadow' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Events I Created */}
          {tab === 'created' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">{myEvents.length} event{myEvents.length !== 1 ? 's' : ''} created</p>
                <button onClick={() => navigate('/student/create-event')}
                  className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition">
                  + Create New
                </button>
              </div>
              {myEvents.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <div className="text-5xl mb-4"><Ticket size={48} /></div>
                  <p className="text-lg font-medium">No events created yet</p>
                  <button onClick={() => navigate('/student/create-event')} className="mt-4 px-5 py-2 bg-purple-600 text-white rounded-xl text-sm hover:bg-purple-700 transition">
                    Create Your First Event
                  </button>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        {['Event', 'Type', 'Date', 'Status', 'Participants', 'Actions'].map(h => (
                          <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {myEvents.map(event => (
                        <tr key={event._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                          <td className="px-4 py-4">
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{event.title}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{event.venue}</p>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 text-xs rounded-full font-semibold ${eventTypeColors[event.eventType] || 'bg-gray-100 text-gray-600'}`}>
                              {event.eventType}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(event.date)}
                          </td>
                          <td className="px-4 py-4"><StatusBadge status={event.status} /></td>
                          <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                            {event.registeredCount || 0} / {event.maxParticipants}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-1.5">
                              {event.status === 'pending' && (
                                <>
                                  <button onClick={() => navigate('/student/create-event', { state: { editEvent: event } })}
                                    className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition">Edit</button>
                                  <button onClick={() => setDeleteConfirm(event)}
                                    className="px-3 py-1.5 text-xs bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition">Delete</button>
                                </>
                              )}
                              {event.status === 'rejected' && event.rejectionReason && (
                                <span className="text-xs text-red-500 italic">"{event.rejectionReason}"</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Events I Registered */}
          {tab === 'registered' && (
            <>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{myRegs.length} registration{myRegs.length !== 1 ? 's' : ''}</p>
              {myRegs.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <div className="text-5xl mb-4"><ClipboardList size={48} /></div>
                  <p className="text-lg font-medium">No registrations yet</p>
                  <button onClick={() => navigate('/student/events')} className="mt-4 px-5 py-2 bg-purple-600 text-white rounded-xl text-sm hover:bg-purple-700 transition">
                    Browse Events
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myRegs.map(reg => (
                    <div key={reg._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
                      {reg.event?.posterImage && (
                        <img src={`/uploads/posters/${reg.event.posterImage}`} alt="poster" className="w-full h-32 object-cover" />
                      )}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-semibold text-gray-800 dark:text-white text-sm">{reg.event?.title}</h4>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full shrink-0 ${reg.attendanceStatus === 'attended' ? 'bg-green-100 text-green-700' : reg.attendanceStatus === 'absent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                            {reg.attendanceStatus}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-3"><CalendarDays size={14} /> {formatDate(reg.event?.date)} &nbsp; <MapPin size={14} /> {reg.event?.venue}</p>

                        {/* QR Code */}
                        {reg.qrCode && (
                          <button onClick={() => setQrModal({ qrCode: reg.qrCode, eventTitle: reg.event?.title })}
                            className="w-full py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-semibold hover:bg-purple-100 transition mb-2">
                            <span className="flex items-center justify-center gap-2"><Smartphone size={14} /> Show QR Code</span>
                          </button>
                        )}

                        {/* Rate button if attended */}
                        {reg.attendanceStatus === 'attended' && !reg.rating && (
                          <button onClick={() => setRatingModal({ eventId: reg.event?._id, eventTitle: reg.event?.title })}
                            className="w-full py-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 rounded-xl text-xs font-semibold hover:bg-yellow-100 transition">
                            <div className="flex items-center justify-center gap-2"><Star size={14} /> Rate this Event</div>
                          </button>
                        )}
                        {reg.rating && (
                          <div className="flex gap-0.5 mt-1">
                            {[1,2,3,4,5].map(s => (
                              <span key={s} className={s <= reg.rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                            ))}
                            <span className="text-xs text-gray-400 ml-1">Your rating</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* QR Code Modal */}
      {qrModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setQrModal(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{qrModal.eventTitle}</h3>
            <p className="text-sm text-gray-500 mb-4">Show this QR code for attendance</p>
            <img src={qrModal.qrCode} alt="QR Code" className="w-48 h-48 object-contain mx-auto border-4 border-purple-100 rounded-xl" />
            <button onClick={() => setQrModal(null)} className="mt-6 px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition">Close</button>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">Rate Event</h3>
            <p className="text-sm text-gray-500 mb-5">{ratingModal.eventTitle}</p>
            <div className="flex justify-center gap-2 mb-4">
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setRating(s)}
                  className={`text-3xl transition-transform hover:scale-110 ${s <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
              ))}
            </div>
            <textarea value={review} onChange={e => setReview(e.target.value)} placeholder="Write a review (optional)" rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setRatingModal(null); setRating(0); setReview(''); }}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
                <button onClick={handleRate} className="flex-1 py-2.5 rounded-xl bg-yellow-500 text-white text-sm font-semibold hover:bg-yellow-600 transition">
                  <div className="flex items-center justify-center gap-2"><Star size={14} /> Submit</div>
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Delete Event?</h3>
            <p className="text-sm text-gray-500 mb-5">Are you sure you want to delete <span className="font-semibold text-gray-700 dark:text-gray-200">"{deleteConfirm.title}"</span>? This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">Delete</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
