import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { eventService } from '../../services/eventService';
import { DEPARTMENTS, EVENT_TYPES } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Camera, X, Send } from 'lucide-react';

const INITIAL = {
  title: '', description: '', eventType: '', department: '',
  date: '', time: '', venue: '', maxParticipants: '', registrationDeadline: '',
};

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [poster, setPoster] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Only image files are allowed'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setPoster(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.eventType) errs.eventType = 'Event type is required';
    if (!form.department) errs.department = 'Department is required';
    if (!form.date) errs.date = 'Date is required';
    if (!form.time) errs.time = 'Time is required';
    if (!form.venue.trim()) errs.venue = 'Venue is required';
    if (!form.maxParticipants || +form.maxParticipants < 1) errs.maxParticipants = 'Enter a valid number';
    if (!form.registrationDeadline) errs.registrationDeadline = 'Deadline is required';
    if (form.date && form.registrationDeadline && new Date(form.registrationDeadline) >= new Date(form.date)) {
      errs.registrationDeadline = 'Deadline must be before event date';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (poster) formData.append('poster', poster);
      await eventService.createEvent(formData);
      toast.success('Event submitted for approval!');
      navigate('/student/my-events');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 rounded-xl border text-sm bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${errors[field] ? 'border-red-400 bg-red-50/50' : 'border-gray-200 dark:border-gray-600'}`;

  const labelClass = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5';

  return (
    <Layout pageTitle="Create Event">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-6 mb-6 text-white">
          <h2 className="text-xl font-bold">Create New Event</h2>
          <p className="text-purple-200 text-sm mt-1">Your event will be reviewed by an admin before going live.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Basic Info */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
            <h3 className="text-base font-bold text-gray-800 dark:text-white mb-5">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Event Title *</label>
                <input name="title" value={form.title} onChange={handleChange} placeholder="Enter a descriptive event title" className={inputClass('title')} />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
              </div>
              <div>
                <label className={labelClass}>Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                  placeholder="Describe your event in detail — agenda, speakers, prizes, etc."
                  className={`${inputClass('description')} resize-none`} />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Event Type *</label>
                  <select name="eventType" value={form.eventType} onChange={handleChange} className={inputClass('eventType')}>
                    <option value="">Select type</option>
                    {EVENT_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                  {errors.eventType && <p className="text-red-500 text-xs mt-1">{errors.eventType}</p>}
                </div>
                <div>
                  <label className={labelClass}>Department *</label>
                  <select name="department" value={form.department} onChange={handleChange} className={inputClass('department')}>
                    <option value="">Select department</option>
                    <option value="All">All (Open to everyone)</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Date, Time, Venue */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
            <h3 className="text-base font-bold text-gray-800 dark:text-white mb-5">Schedule & Location</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Event Date *</label>
                <input type="date" name="date" value={form.date} onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]} className={inputClass('date')} />
                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
              </div>
              <div>
                <label className={labelClass}>Time *</label>
                <input type="time" name="time" value={form.time} onChange={handleChange} className={inputClass('time')} />
                {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time}</p>}
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Venue *</label>
                <input name="venue" value={form.venue} onChange={handleChange} placeholder="e.g. Main Auditorium, Lab 301, Ground Floor" className={inputClass('venue')} />
                {errors.venue && <p className="text-red-500 text-xs mt-1">{errors.venue}</p>}
              </div>
              <div>
                <label className={labelClass}>Max Participants *</label>
                <input type="number" name="maxParticipants" value={form.maxParticipants} onChange={handleChange}
                  min="1" placeholder="e.g. 100" className={inputClass('maxParticipants')} />
                {errors.maxParticipants && <p className="text-red-500 text-xs mt-1">{errors.maxParticipants}</p>}
              </div>
              <div>
                <label className={labelClass}>Registration Deadline *</label>
                <input type="date" name="registrationDeadline" value={form.registrationDeadline} onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  max={form.date || undefined} className={inputClass('registrationDeadline')} />
                {errors.registrationDeadline && <p className="text-red-500 text-xs mt-1">{errors.registrationDeadline}</p>}
              </div>
            </div>
          </div>

          {/* Poster Upload */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700">
            <h3 className="text-base font-bold text-gray-800 dark:text-white mb-5">Event Poster (Optional)</h3>
            <div className="flex gap-6 items-start">
              <div className="flex-1">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 cursor-pointer hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition">
                  <div className="text-3xl mb-2"><Camera size={28} /></div>
                  <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">Click to upload poster</span>
                  <span className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — max 5MB</span>
                  <input type="file" accept="image/*" onChange={handlePosterChange} className="hidden" />
                </label>
              </div>
              {posterPreview && (
                <div className="relative w-36 h-36 flex-shrink-0">
                  <img src={posterPreview} alt="Poster preview" className="w-36 h-36 object-cover rounded-xl border border-gray-200 dark:border-gray-600" />
                  <button type="button" onClick={() => { setPoster(null); setPosterPreview(null); }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"><X size={12} /></button>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pb-6">
            <button type="button" onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-xl font-semibold text-sm hover:from-violet-700 hover:to-purple-800 transition disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting…</> : <><Send size={16} /> <span>Submit for Approval</span></>}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
