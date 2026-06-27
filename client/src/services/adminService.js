import api from './api';

// Admin Dashboard Stats
export const getAdminStats = () => api.get('/admin/stats');

// User Management
export const getAllUsers = () => api.get('/admin/users');
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

// Seller Management
export const getAllSellers = () => api.get('/admin/sellers');
export const approveSeller = (id) => api.put(`/admin/sellers/${id}/approve`);
export const suspendSeller = (id) => api.put(`/admin/sellers/${id}/suspend`);

export const getKYCApplications = () => api.get('/admin/kyc');
export const approveKYC = (id) => api.put(`/admin/kyc/${id}/approve`);
export const rejectKYC = (id) => api.put(`/admin/kyc/${id}/reject`);

// Products Management
export const getPendingProducts = () => api.get('/admin/products/pending');
export const approveProduct = (id) => api.put(`/admin/products/${id}/approve`);
export const rejectProduct = (id) => api.put(`/admin/products/${id}/reject`);

// Reviews Management
export const getAllReviews = () => api.get('/admin/reviews');
export const deleteReview = (id) => api.delete(`/admin/reviews/${id}`);

// Delivery Partners Management
export const getDeliveryPartners = () => api.get('/admin/delivery-partners');
export const createDeliveryPartner = (data) => api.post('/admin/delivery-partners', data);
export const deleteDeliveryPartner = (id) => api.delete(`/admin/delivery-partners/${id}`);

// Returns Management
export const getReturnRequests = () => api.get('/admin/returns');
export const approveReturn = (data) => api.put('/admin/returns/approve', data);
export const rejectReturn = (data) => api.put('/admin/returns/reject', data);

// Coupons Management
export const getAdminCoupons = () => api.get('/admin/coupons');
export const createAdminCoupon = (data) => api.post('/admin/coupons', data);
export const deleteAdminCoupon = (id) => api.delete(`/admin/coupons/${id}`);

// Banners Management
export const getAdminBanners = () => api.get('/admin/banners');
export const createAdminBanner = (data) => api.post('/admin/banners', data);
export const deleteAdminBanner = (id) => api.delete(`/admin/banners/${id}`);

// Offers Management
export const getAdminOffers = () => api.get('/admin/offers');
export const createAdminOffer = (data) => api.post('/admin/offers', data);
export const deleteAdminOffer = (id) => api.delete(`/admin/offers/${id}`);

// System Settings
export const getSystemSettings = () => api.get('/admin/settings');
export const updateSystemSettings = (data) => api.put('/admin/settings', data);

// Admin Roles
export const getAdminUsers = () => api.get('/admin/admins');
export const promoteToAdmin = (data) => api.post('/admin/admins/promote', data);
export const demoteAdmin = (id) => api.put(`/admin/admins/demote/${id}`);

// Broadcast & Analytics
export const broadcastNotification = (data) => api.post('/admin/broadcast', data);
export const getAnalytics = () => api.get('/admin/analytics');

// Orders Management
export const getAdminOrders = () => api.get('/admin/orders');
