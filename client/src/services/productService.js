import api from './api';

export const getProducts = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v);
  });
  const query = qs.toString();
  return api.get(`/products${query ? `?${query}` : ''}`);
};

export const getProductById = (id) => api.get(`/products/${id}`);

export const getFeaturedProducts = () => api.get('/products/featured');

export const createProduct = (data) => api.post('/products', data);

export const updateProduct = (id, data) => api.put(`/products/${id}`, data);

export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getCategories = () => api.get('/catalog/categories');
export const createCategory = (data) => api.post('/catalog/categories', data);
export const deleteCategory = (id) => api.delete(`/catalog/categories/${id}`);

export const getBrands = () => api.get('/catalog/brands');
export const createBrand = (data) => api.post('/catalog/brands', data);
export const deleteBrand = (id) => api.delete(`/catalog/brands/${id}`);

// Banners (Public)
export const getPublicBanners = () => api.get('/banners');
