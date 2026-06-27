import api from './api';

export const fetchProfile = () => api.get('/auth/profile');
export const updateProfile = (payload) => api.put('/users/profile', payload);
export const changePassword = (payload) => api.put('/users/change-password', payload);
export const getUserOrders = () => api.get('/orders');
export const requestRefund = (orderId, reason) => api.post(`/orders/${orderId}/request-refund`, { refundReason: reason });
export const getWishlist = () => api.get('/users/wishlist');
export const addToWishlist = (productId) => api.post('/users/wishlist', { productId });
export const removeFromWishlist = (productId) => api.delete(`/users/wishlist?productId=${productId}`);
export const getAddresses = () => api.get('/users/addresses');
export const addAddress = (payload) => api.post('/users/addresses', payload);
export const updateAddress = (id, payload) => api.put(`/users/addresses/${id}`, payload);
export const deleteAddress = (id) => api.delete(`/users/addresses/${id}`);
