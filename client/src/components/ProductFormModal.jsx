import { useState, useEffect } from 'react';
import { createProduct, updateProduct, getCategories, getBrands } from '../services/productService';
import { createSellerProduct, updateSellerProduct } from '../services/sellerService';

function ProductFormModal({ isOpen, onClose, product, onSave, isSellerMode = false }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    discount: '0',
    category: '',
    subcategory: '',
    brand: '',
    stock: '',
    imageUrl: '',
    imageFile: null
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [brandsList, setBrandsList] = useState([]);

  useEffect(() => {
    const fetchCatalogData = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([getCategories(), getBrands()]);
        setCategoriesList(catRes.data.data || []);
        setBrandsList(brandRes.data.data || []);
      } catch (err) {
        console.error('Failed to load catalog data');
      }
    };
    if (isOpen) fetchCatalogData();
  }, [isOpen]);

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        price: product.price || '',
        discount: product.discount || '0',
        category: product.category || '',
        subcategory: product.subcategory || '',
        brand: product.brand || '',
        stock: product.stock || '',
        imageUrl: product.images?.[0]?.url || '',
        imageFile: null
      });
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        discount: '0',
        category: '',
        subcategory: '',
        brand: '',
        stock: '',
        imageUrl: '',
        imageFile: null
      });
    }
    setError(null);
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, imageFile: e.target.files[0], imageUrl: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let payload;
    if (formData.imageFile) {
      payload = new FormData();
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('price', Number(formData.price));
      payload.append('discount', Number(formData.discount));
      payload.append('category', formData.category);
      payload.append('subcategory', formData.subcategory);
      payload.append('brand', formData.brand);
      payload.append('stock', Number(formData.stock));
      payload.append('images', formData.imageFile);
    } else {
      payload = {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        discount: Number(formData.discount),
        category: formData.category,
        subcategory: formData.subcategory,
        brand: formData.brand,
        stock: Number(formData.stock),
        imageUrl: formData.imageUrl
      };
    }

    try {
      if (isSellerMode) {
        if (product) await updateSellerProduct(product._id, payload);
        else await createSellerProduct(payload);
      } else {
        if (product) await updateProduct(product._id, payload);
        else await createProduct(payload);
      }
      onSave();
      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-slate-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition rounded-full hover:bg-slate-50">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Product Title</label>
              <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" placeholder="e.g. Classic White Tee" />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Description</label>
              <textarea required rows="3" name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" placeholder="Describe the product..." />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Price ($)</label>
              <input required type="number" step="0.01" min="0" name="price" value={formData.price} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Discount (%)</label>
              <input type="number" min="0" max="100" name="discount" value={formData.discount} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Category</label>
              <select required name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition">
                <option value="">Select Category</option>
                {categoriesList.map(cat => (
                  <option key={cat._id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Subcategory</label>
              <input required type="text" name="subcategory" value={formData.subcategory} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" placeholder="e.g. Graphic Tees" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Brand</label>
              <select name="brand" value={formData.brand} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition">
                <option value="">Select Brand</option>
                {brandsList.map(brand => (
                  <option key={brand._id} value={brand.name}>{brand.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Stock</label>
              <input required type="number" min="0" name="stock" value={formData.stock} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition" />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Product Image (File or URL)</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input type="file" name="imageFile" accept="image/*" onChange={handleFileChange} className="w-full sm:w-1/2 px-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 transition file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                <span className="text-sm font-bold text-slate-400 flex items-center justify-center">OR</span>
                <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} disabled={!!formData.imageFile} className="w-full sm:w-1/2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-400 focus:bg-white transition disabled:opacity-50" placeholder="https://..." />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-full transition">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-full shadow-sm transition">
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProductFormModal;
