import api from './api';

export const authService = {
  loginStudent: (email, password) => api.post('/auth/login', { email, password, role: 'student' }),
  loginAdmin: (email, password) => api.post('/auth/login', { email, password, role: 'admin' }),
  login: (email, password, role) => api.post('/auth/login', { email, password, role }),
  registerStudent: (data) => api.post('/auth/register/student', data),
  registerAdmin: (data) => api.post('/auth/register/admin', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

