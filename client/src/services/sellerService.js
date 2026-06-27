import api from './api';

// Profile
export const getSellerProfile = () => api.get('/seller/profile');
export const updateSellerProfile = (data) => api.put('/seller/profile', data);

// Products
export const getSellerProducts = () => api.get('/seller/products');
export const createSellerProduct = (data) => api.post('/seller/products', data);
export const updateSellerProduct = (id, data) => api.put(`/seller/products/${id}`, data);
export const deleteSellerProduct = (id) => api.delete(`/seller/products/${id}`);

// Orders
export const getSellerOrders = () => api.get('/seller/orders');
export const updateSellerOrderItemStatus = (orderId, itemId, data) => {
  return api.put(`/seller/orders/${orderId}/item/${itemId}/status`, data);
};

export const getSellerAnalytics = () => {
  return api.get('/seller/analytics');
};

// Coupons
export const getSellerCoupons = () => api.get('/seller/coupons');
export const createSellerCoupon = (data) => api.post('/seller/coupons', data);
export const deleteSellerCoupon = (id) => api.delete(`/seller/coupons/${id}`);
