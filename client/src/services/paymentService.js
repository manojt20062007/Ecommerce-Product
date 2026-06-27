import api from './api';

export const createRazorpayOrder = (orderId) => api.post('/payments/create-order', { orderId });
export const verifyRazorpayPayment = (payload) => api.post('/payments/verify', payload);
