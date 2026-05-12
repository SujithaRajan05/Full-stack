import api from './api';

export const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  getStudents: (params) => api.get('/admin/students', { params }),
  toggleBlockStudent: (id) => api.put(`/admin/students/${id}/block`),
  removeStudent: (id) => api.delete(`/admin/students/${id}`),
  getActivityLogs: (params) => api.get('/admin/activity-logs', { params }),
  exportData: (type) => api.get(`/admin/export/${type}`, { responseType: 'blob' }),
};
