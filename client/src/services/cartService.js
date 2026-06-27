import api from './api';

export const getCart = () => api.get('/cart');
export const addToCart = (payload) => api.post('/cart/add', payload);
export const updateCartItem = (itemId, payload) => api.put(`/cart/item/${itemId}`, payload);
export const removeCartItem = (itemId) => api.delete(`/cart/item/${itemId}`);
export const clearCart = () => api.delete('/cart/clear');
