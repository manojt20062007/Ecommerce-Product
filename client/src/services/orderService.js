import api from './api';

export const getOrderById = (id) => api.get(`/orders/${id}`);
export const getUserOrders = () => api.get('/orders');
export const createOrder = (payload) => api.post('/orders', payload);
export const getAllOrders = () => api.get('/orders/admin/all');
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { orderStatus: status });
export const returnOrderItem = (orderId, itemId) => api.put(`/orders/${orderId}/item/${itemId}/return`);
export const cancelOrder = (id) => api.put(`/orders/${id}/cancel`);
