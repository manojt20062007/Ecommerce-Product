import api from './api';

export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const fetchUserProfile = () => api.get('/auth/profile');
export const forgotPassword = (payload) => api.post('/auth/forgot-password', payload);
export const resetPassword = (token, payload) => api.post(`/auth/reset-password/${token}`, payload);
