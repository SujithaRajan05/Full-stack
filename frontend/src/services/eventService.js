import api from './api';

export const eventService = {
  getEvents: (params) => api.get('/events', { params }),
  getMyEvents: () => api.get('/events/my-events'),
  getEvent: (id) => api.get(`/events/${id}`),
  getEventStats: () => api.get('/events/stats'),
  getLeaderboard: () => api.get('/events/leaderboard'),
  createEvent: (data) => api.post('/events', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateEvent: (id, data) => api.put(`/events/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  approveEvent: (id, data) => api.put(`/events/${id}/approval`, data),
  rateEvent: (id, data) => api.post(`/events/${id}/rate`, data),

  // Registrations
  registerForEvent: (eventId, data) => api.post(`/registrations/register/${eventId}`, data),
  cancelRegistration: (eventId) => api.delete(`/registrations/${eventId}`),
  getMyRegistrations: () => api.get('/registrations/my-registrations'),
  getEventRegistrations: (eventId) => api.get(`/registrations/event/${eventId}`),

  // Notifications
  getNotifications: () => api.get('/notifications'),
  markNotificationRead: (id) => api.put(`/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/notifications/mark-all-read'),
};

