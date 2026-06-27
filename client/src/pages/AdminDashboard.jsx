import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import { getAdminStats, getAllUsers, getAllSellers, getKYCApplications, approveSeller, suspendSeller, approveKYC, rejectKYC, getAdminOrders, getPendingProducts, approveProduct, rejectProduct, getAllReviews, deleteReview, getDeliveryPartners, createDeliveryPartner, deleteDeliveryPartner, getReturnRequests, approveReturn, rejectReturn, getAdminCoupons, createAdminCoupon, deleteAdminCoupon, getAdminBanners, createAdminBanner, deleteAdminBanner, getAdminOffers, createAdminOffer, deleteAdminOffer, getSystemSettings, updateSystemSettings, getAdminUsers, promoteToAdmin, demoteAdmin, broadcastNotification, getAnalytics } from '../services/adminService';
import { getProducts, deleteProduct, getCategories, createCategory, deleteCategory, getBrands, createBrand, deleteBrand } from '../services/productService';

function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // For Coupons
  const [couponCode, setCouponCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');

  // For Banners
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerImg, setBannerImg] = useState('');
  const [bannerLink, setBannerLink] = useState('');

  // For Offers
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerEndDate, setOfferEndDate] = useState('');

  // Phase 4
  const [promoteEmail, setPromoteEmail] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  // Settings State
  const [settings, setSettings] = useState({ siteName: '', contactEmail: '', maintenanceMode: false, orderPrefix: '' });

  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchData(tab);
  }, [tab, user]);

  const fetchData = async (tabName) => {
    setLoading(true);
    try {
      if (tabName === 'products') {
        const response = await getProducts({ limit: 100 });
        setData(response.data.data || []);
      } else if (tabName === 'orders') {
        const response = await getAdminOrders();
        setData(response.data.data || []);
      } else if (tabName === 'users') {
        const response = await getAllUsers();
        setData(response.data.data || []);
      } else if (tabName === 'sellers') {
        const response = await getAllSellers();
        setData(response.data.data || []);
      } else if (tabName === 'kyc') {
        const response = await getKYCApplications();
        setData(response.data.data || []);
      } else if (tabName === 'categories') {
        const response = await getCategories();
        setData(response.data.data || []);
      } else if (tabName === 'brands') {
        const response = await getBrands();
        setData(response.data.data || []);
      } else if (tabName === 'pending-products') {
        const response = await getPendingProducts();
        setData(response.data.data || []);
      } else if (tabName === 'reviews') {
        const response = await getAllReviews();
        setData(response.data.data || []);
      } else if (tabName === 'delivery') {
        const response = await getDeliveryPartners();
        setData(response.data.data || []);
      } else if (tabName === 'returns') {
        const response = await getReturnRequests();
        setData(response.data.data || []);
      } else if (tabName === 'payments') {
        const response = await getAdminOrders();
        setData(response.data.data || []);
      } else if (tabName === 'coupons') {
        const response = await getAdminCoupons();
        setData(response.data.data || []);
      } else if (tabName === 'banners') {
        const response = await getAdminBanners();
        setData(response.data.data || []);
      } else if (tabName === 'offers') {
        const response = await getAdminOffers();
        setData(response.data.data || []);
      } else if (tabName === 'settings') {
        const response = await getSystemSettings();
        setSettings(response.data.data || {});
      } else if (tabName === 'admins') {
        const response = await getAdminUsers();
        setData(response.data.data || []);
      } else if (tabName === 'analytics') {
        const response = await getAnalytics();
        setData(response.data.data || []);
      } else if (tabName === 'overview') {
        const response = await getAdminStats();
        setData(response.data.data || {});
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await createCategory({ name: newName, description: newDesc });
      setNewName(''); setNewDesc('');
      fetchData('categories');
    } catch (err) { alert('Failed to create category'); }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete category?')) return;
    try { await deleteCategory(id); fetchData('categories'); }
    catch (err) { alert('Failed to delete category'); }
  };

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    try {
      await createBrand({ name: newName, description: newDesc });
      setNewName(''); setNewDesc('');
      fetchData('brands');
    } catch (err) { alert('Failed to create brand'); }
  };

  const handleDeleteBrand = async (id) => {
    if (!window.confirm('Delete brand?')) return;
    try { await deleteBrand(id); fetchData('brands'); }
    catch (err) { alert('Failed to delete brand'); }
  };

  const handleApproveSeller = async (id) => {
    try {
      await approveSeller(id);
      fetchData('sellers'); // Refresh sellers tab
    } catch (err) {
      alert('Failed to approve seller.');
    }
  };

  const handleSuspendSeller = async (id) => {
    try {
      await suspendSeller(id);
      fetchData('sellers');
    } catch (err) {
      alert('Failed to suspend seller.');
    }
  };

  const handleApproveKYC = async (id) => {
    try {
      await approveKYC(id);
      fetchData('kyc'); // Refresh KYC tab
    } catch (err) {
      alert('Failed to approve KYC application.');
    }
  };

  const handleRejectKYC = async (id) => {
    if (!window.confirm('Are you sure you want to reject this KYC application?')) return;
    try {
      await rejectKYC(id);
      fetchData('kyc'); // Refresh KYC tab
    } catch (err) {
      alert('Failed to reject KYC application.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this global product?')) return;
    try {
      await deleteProduct(id);
      fetchData('products');
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const handleApproveProduct = async (id) => {
    try {
      await approveProduct(id);
      fetchData('pending-products');
    } catch (err) { alert('Failed to approve product.'); }
  };

  const handleRejectProduct = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await rejectProduct(id);
      fetchData('pending-products');
    } catch (err) { alert('Failed to reject product.'); }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await deleteReview(id);
      fetchData('reviews');
    } catch (err) { alert('Failed to delete review.'); }
  };

  const handleCreateDeliveryPartner = async (e) => {
    e.preventDefault();
    try {
      await createDeliveryPartner({ name: newName, trackingUrlFormat: newDesc });
      setNewName(''); setNewDesc('');
      fetchData('delivery');
    } catch (err) { alert('Failed to create partner'); }
  };

  const handleDeleteDeliveryPartner = async (id) => {
    if (!window.confirm('Are you sure you want to delete this delivery partner?')) return;
    try {
      await deleteDeliveryPartner(id);
      fetchData('delivery');
    } catch (err) { alert('Failed to delete partner.'); }
  };

  const handleApproveReturn = async (orderId, itemId) => {
    try {
      await approveReturn({ orderId, itemId });
      fetchData('returns');
    } catch (err) { alert('Failed to approve return.'); }
  };

  const handleRejectReturn = async (orderId, itemId) => {
    if (!window.confirm('Are you sure you want to reject this return?')) return;
    try {
      await rejectReturn({ orderId, itemId });
      fetchData('returns');
    } catch (err) { alert('Failed to reject return.'); }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await createAdminCoupon({ code: couponCode, discountType, discountValue: Number(discountValue) });
      setCouponCode(''); setDiscountValue('');
      fetchData('coupons');
    } catch (err) { alert('Failed to create coupon.'); }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Are you sure you want to delete this global coupon?')) return;
    try {
      await deleteAdminCoupon(id);
      fetchData('coupons');
    } catch (err) { alert('Failed to delete coupon.'); }
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      await createAdminBanner({ title: bannerTitle, imageUrl: bannerImg, link: bannerLink || '/products' });
      setBannerTitle(''); setBannerImg(''); setBannerLink('');
      fetchData('banners');
    } catch (err) { alert('Failed to create banner.'); }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      await deleteAdminBanner(id);
      fetchData('banners');
    } catch (err) { alert('Failed to delete banner.'); }
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    try {
      await createAdminOffer({ title: offerTitle, description: offerDesc, discountPercentage: Number(offerDiscount), endDate: offerEndDate });
      setOfferTitle(''); setOfferDesc(''); setOfferDiscount(''); setOfferEndDate('');
      fetchData('offers');
    } catch (err) { alert('Failed to create offer.'); }
  };

  const handleDeleteOffer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer?')) return;
    try {
      await deleteAdminOffer(id);
      fetchData('offers');
    } catch (err) { alert('Failed to delete offer.'); }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await updateSystemSettings(settings);
      alert('Settings updated successfully!');
    } catch (err) { alert('Failed to update settings.'); }
  };

  const handlePromoteAdmin = async (e) => {
    e.preventDefault();
    try {
      await promoteToAdmin({ email: promoteEmail });
      setPromoteEmail('');
      fetchData('admins');
      alert('User promoted to Admin successfully');
    } catch (err) { alert('Failed to promote user.'); }
  };

  const handleDemoteAdmin = async (id) => {
    if (!window.confirm('Demote this admin to regular user?')) return;
    try {
      await demoteAdmin(id);
      fetchData('admins');
    } catch (err) { alert('Failed to demote admin.'); }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      await broadcastNotification({ title: broadcastTitle, message: broadcastMessage });
      setBroadcastTitle(''); setBroadcastMessage('');
      alert('Broadcast sent to all users!');
    } catch (err) { alert('Failed to send broadcast.'); }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-4xl mt-12 rounded-2xl bg-red-50 p-8 border border-red-100 text-center shadow-sm">
        <h2 className="text-xl font-bold text-red-700 mb-2">Access Denied</h2>
        <p className="text-red-600">You must be registered as an admin to view this global dashboard.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 animate-fade-in-up pb-12 mt-8 px-4">
      <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_70%_50%,rgba(245,158,11,0.15),transparent)] pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Global Admin Dashboard</h1>
          <p className="mt-2 text-slate-300 max-w-lg">Oversight of all users, sellers, global orders, and platform revenue.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 sm:gap-4 border-b border-slate-200">
        {['overview', 'users', 'sellers', 'kyc', 'categories', 'brands', 'products', 'pending-products', 'reviews', 'delivery', 'returns', 'coupons', 'banners', 'offers', 'payments', 'orders', 'settings', 'admins', 'broadcasts', 'analytics'].map((tabName) => (
          <button
            key={tabName}
            onClick={() => setTab(tabName)}
            className={`px-5 py-3 font-bold capitalize transition text-sm sm:text-base border-b-2 ${tab === tabName
              ? 'border-yellow-500 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            {tabName}
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200/80 min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading dashboard data...</p>
          </div>
        ) : tab === 'overview' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Platform Overview</h2>
            <div className="grid sm:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Platform Revenue</p>
                <p className="text-3xl font-extrabold text-slate-900">${(data?.totalRevenue || 0).toFixed(2)}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Sellers</p>
                <p className="text-3xl font-extrabold text-slate-900">{data?.totalSellers || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Users</p>
                <p className="text-3xl font-extrabold text-slate-900">{data?.totalUsers || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Products</p>
                <p className="text-3xl font-extrabold text-slate-900">{data?.totalProducts || 0}</p>
              </div>
            </div>
          </div>
        ) : tab === 'users' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Registered Users</h2>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(u => (
                <div key={u._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{u.name}</p>
                    <p className="text-sm text-slate-500">{u.email}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-400 bg-slate-200 px-3 py-1 rounded-full self-start">USER</span>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'sellers' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Registered Sellers</h2>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(s => (
                <div key={s._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{s.name} <span className="font-normal text-slate-500">({s.storeName || 'No Store Name'})</span></p>
                    <p className="text-sm text-slate-500">{s.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${s.isSellerActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {s.isSellerActive ? 'Active' : 'Suspended'}
                    </span>
                    {!s.isSellerActive ? (
                      <button onClick={() => handleApproveSeller(s._id)} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition underline">Approve</button>
                    ) : (
                      <button onClick={() => handleSuspendSeller(s._id)} className="text-xs font-bold text-red-600 hover:text-red-800 transition underline">Suspend</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'kyc' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Pending KYC Applications</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                  No pending KYC applications.
                </div>
              ) : (
                Array.isArray(data) && data.map(kyc => (
                  <div key={kyc._id} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900 text-lg">{kyc.businessName}</p>
                      <p className="text-sm font-semibold text-slate-600">Applicant: {kyc.user?.name} ({kyc.user?.email})</p>
                      <p className="text-xs text-slate-500">Tax ID: {kyc.taxId}</p>
                      <p className="text-xs text-slate-500">
                        Address: {kyc.businessAddress ? `${kyc.businessAddress.street || ''}, ${kyc.businessAddress.city || ''}, ${kyc.businessAddress.state || ''}` : 'N/A'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Bank Details: {kyc.bankDetails ? `${kyc.bankDetails.bankName || ''} (${kyc.bankDetails.accountNumber || ''})` : 'N/A'}
                      </p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <button
                        onClick={() => handleApproveKYC(kyc._id)}
                        className="bg-green-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-green-700 transition"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectKYC(kyc._id)}
                        className="bg-red-100 text-red-600 font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-200 transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : tab === 'categories' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Categories</h2>
            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input type="text" placeholder="Category Name" value={newName} onChange={e => setNewName(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="text" placeholder="Description" value={newDesc} onChange={e => setNewDesc(e.target.value)} className="flex-2 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Add</button>
            </form>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(cat => (
                <div key={cat._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{cat.name}</p>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                  <button onClick={() => handleDeleteCategory(cat._id)} className="text-xs font-bold text-red-600 hover:text-red-800">Delete</button>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'brands' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Brands</h2>
            <form onSubmit={handleCreateBrand} className="flex gap-2">
              <input type="text" placeholder="Brand Name" value={newName} onChange={e => setNewName(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="text" placeholder="Description" value={newDesc} onChange={e => setNewDesc(e.target.value)} className="flex-2 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Add</button>
            </form>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(brand => (
                <div key={brand._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{brand.name}</p>
                    <p className="text-xs text-slate-500">{brand.description}</p>
                  </div>
                  <button onClick={() => handleDeleteBrand(brand._id)} className="text-xs font-bold text-red-600 hover:text-red-800">Delete</button>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'pending-products' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Pending Products</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.map(product => (
                <div key={product._id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row justify-between gap-4">
                  <div className="flex gap-4">
                    <img src={product.images?.[0]?.url || 'https://placehold.co/50x50'} alt="" className="w-16 h-16 rounded-lg object-cover bg-slate-100" />
                    <div>
                      <p className="font-bold text-slate-900">{product.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{product.description}</p>
                      <p className="text-xs text-slate-600 font-semibold mt-1">Seller: {product.seller?.storeName || product.seller?.name}</p>
                      <p className="text-xs text-slate-500">Price: ${product.price} | Stock: {product.stock}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <button
                      onClick={() => handleApproveProduct(product._id)}
                      className="bg-green-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-green-700 transition"
                    >Approve</button>
                    <button
                      onClick={() => handleRejectProduct(product._id)}
                      className="bg-red-100 text-red-600 font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-200 transition"
                    >Reject</button>
                  </div>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No pending products.</div>
              )}
            </div>
          </div>
        ) : tab === 'reviews' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Reviews</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.map(review => (
                <div key={review._id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-bold">{review.rating} ★</span>
                      <span className="font-bold text-slate-900 text-sm">{review.title}</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{review.comment}</p>
                    <p className="text-xs text-slate-500">By: {review.user?.name} | Product: {review.product?.title}</p>
                  </div>
                  <button onClick={() => handleDeleteReview(review._id)} className="text-xs font-bold text-red-600 hover:text-red-800 h-fit whitespace-nowrap">Delete</button>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No reviews found.</div>
              )}
            </div>
          </div>
        ) : tab === 'delivery' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Delivery Partners</h2>
            <form onSubmit={handleCreateDeliveryPartner} className="flex gap-2">
              <input type="text" placeholder="Partner Name (e.g. FedEx)" value={newName} onChange={e => setNewName(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="text" placeholder="Tracking URL Format (e.g. https://...?id={TRACKING_NUMBER})" value={newDesc} onChange={e => setNewDesc(e.target.value)} required className="flex-2 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Add</button>
            </form>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(partner => (
                <div key={partner._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{partner.name}</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">{partner.trackingUrlFormat}</p>
                  </div>
                  <button onClick={() => handleDeleteDeliveryPartner(partner._id)} className="text-xs font-bold text-red-600 hover:text-red-800">Delete</button>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No delivery partners found.</div>
              )}
            </div>
          </div>
        ) : tab === 'returns' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Return Requests</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.map(order => (
                <div key={order._id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="font-bold text-slate-900">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500">Customer: {order.user?.name} ({order.user?.email})</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {order.items.filter(i => i.itemStatus === 'return_requested').map(item => (
                      <div key={item._id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex items-center gap-3">
                          <img src={item.image || 'https://placehold.co/40x40'} alt="" className="w-10 h-10 rounded object-cover" />
                          <div>
                            <p className="font-semibold text-sm text-slate-900 line-clamp-1">{item.name}</p>
                            <p className="text-xs text-slate-500">Price: ${item.price} x {item.quantity}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <button onClick={() => handleApproveReturn(order._id, item._id)} className="bg-green-600 text-white font-bold text-xs px-3 py-1.5 rounded hover:bg-green-700 transition">Approve & Refund</button>
                          <button onClick={() => handleRejectReturn(order._id, item._id)} className="bg-red-100 text-red-600 font-bold text-xs px-3 py-1.5 rounded hover:bg-red-200 transition">Reject Return</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No active return requests.</div>
              )}
            </div>
          </div>
        ) : tab === 'coupons' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Global Coupons</h2>
            <form onSubmit={handleCreateCoupon} className="flex flex-wrap gap-2">
              <input type="text" placeholder="Coupon Code (e.g. SUMMER50)" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} required className="flex-1 min-w-[200px] rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <select value={discountType} onChange={e => setDiscountType(e.target.value)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
              <input type="number" placeholder="Discount Value" value={discountValue} onChange={e => setDiscountValue(e.target.value)} required min="0" className="w-32 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Create</button>
            </form>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(coupon => (
                <div key={coupon._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-slate-900 text-white px-2 py-1 rounded text-xs font-mono font-bold tracking-wider">{coupon.code}</span>
                      <span className="font-bold text-slate-900 text-sm">{coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Used: {coupon.usedCount} times</p>
                  </div>
                  <button onClick={() => handleDeleteCoupon(coupon._id)} className="text-xs font-bold text-red-600 hover:text-red-800">Delete</button>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No global coupons found.</div>
              )}
            </div>
          </div>
        ) : tab === 'offers' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Flash Offers</h2>
            <form onSubmit={handleCreateOffer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <input type="text" placeholder="Offer Title (e.g. Black Friday)" value={offerTitle} onChange={e => setOfferTitle(e.target.value)} required className="lg:col-span-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="text" placeholder="Description" value={offerDesc} onChange={e => setOfferDesc(e.target.value)} className="lg:col-span-2 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="number" placeholder="Discount %" value={offerDiscount} onChange={e => setOfferDiscount(e.target.value)} required min="1" max="100" className="rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="date" value={offerEndDate} onChange={e => setOfferEndDate(e.target.value)} required className="rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="lg:col-span-5 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Launch Offer</button>
            </form>
            <div className="space-y-3">
              {Array.isArray(data) && data.map(offer => (
                <div key={offer._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 bottom-0 w-1 bg-yellow-500"></div>
                  <div className="pl-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{offer.title}</span>
                      <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs font-bold">{offer.discountPercentage}% OFF</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{offer.description}</p>
                    <p className="text-xs text-slate-400 font-mono mt-1">Ends: {new Date(offer.endDate).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleDeleteOffer(offer._id)} className="text-xs font-bold text-red-600 hover:text-red-800">Delete</button>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No active offers found.</div>
              )}
            </div>
          </div>
        ) : tab === 'settings' ? (
          <div className="space-y-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-slate-900">System Settings</h2>
            <form onSubmit={handleUpdateSettings} className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Site Name</label>
                <input type="text" value={settings.siteName || ''} onChange={e => setSettings({ ...settings, siteName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                <input type="email" value={settings.contactEmail || ''} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} className="w-full rounded-lg border border-slate-300 px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Order Prefix</label>
                <input type="text" value={settings.orderPrefix || ''} onChange={e => setSettings({ ...settings, orderPrefix: e.target.value })} className="w-full rounded-lg border border-slate-300 px-4 py-2" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="maintenance" checked={settings.maintenanceMode || false} onChange={e => setSettings({ ...settings, maintenanceMode: e.target.checked })} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
                <label htmlFor="maintenance" className="text-sm font-medium text-slate-700">Enable Maintenance Mode (Site Offline)</label>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700">Save Settings</button>
            </form>
          </div>
        ) : tab === 'admins' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Admins</h2>
            <form onSubmit={handlePromoteAdmin} className="flex gap-2">
              <input type="email" placeholder="User's Email Address to Promote" value={promoteEmail} onChange={e => setPromoteEmail(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Promote to Admin</button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.isArray(data) && data.map(admin => (
                <div key={admin._id} className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col items-center text-center gap-2 relative">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl uppercase">
                    {admin.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{admin.name}</h3>
                    <p className="text-xs text-slate-500">{admin.email}</p>
                  </div>
                  {admin._id !== user._id && (
                    <button onClick={() => handleDemoteAdmin(admin._id)} className="absolute top-2 right-2 text-xs font-bold text-red-600 hover:text-red-800 bg-red-50 px-2 py-1 rounded">Demote</button>
                  )}
                  {admin._id === user._id && (
                    <span className="absolute top-2 right-2 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">You</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'broadcasts' ? (
          <div className="space-y-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-slate-900 text-center">Broadcast Announcement</h2>
            <p className="text-sm text-slate-500 text-center">Send a notification to every user on the platform.</p>
            <form onSubmit={handleBroadcast} className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div>
                <input type="text" placeholder="Title (e.g. System Maintenance Notice)" value={broadcastTitle} onChange={e => setBroadcastTitle(e.target.value)} required className="w-full rounded-lg border border-slate-300 px-4 py-2" />
              </div>
              <div>
                <textarea placeholder="Message content..." value={broadcastMessage} onChange={e => setBroadcastMessage(e.target.value)} required rows="4" className="w-full rounded-lg border border-slate-300 px-4 py-2"></textarea>
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 flex justify-center items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path></svg>
                Send Broadcast to All Users
              </button>
            </form>
          </div>
        ) : tab === 'analytics' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Revenue Analytics (Last 7 Days)</h2>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {Array.isArray(data) && data.length > 0 ? data.map(day => (
                  <div key={day._id} className="flex flex-col items-center justify-end h-64 gap-2">
                    <div className="w-full bg-blue-100 rounded-t-lg flex flex-col justify-end overflow-hidden" style={{ height: '100%' }}>
                      <div className="bg-blue-600 w-full animate-fade-in-up" style={{ height: `${Math.min((day.total / Math.max(...data.map(d => d.total))) * 100, 100)}%` }}></div>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-900">${day.total.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">{new Date(day._id).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-7 h-64 flex items-center justify-center text-slate-500">Not enough sales data for the last 7 days.</div>
                )}
              </div>
            </div>
          </div>
        ) : tab === 'banners' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Manage Hero Banners</h2>
            <form onSubmit={handleCreateBanner} className="flex flex-col sm:flex-row gap-2">
              <input type="text" placeholder="Banner Title" value={bannerTitle} onChange={e => setBannerTitle(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="url" placeholder="Image URL (e.g. https://img.com/banner.jpg)" value={bannerImg} onChange={e => setBannerImg(e.target.value)} required className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <input type="text" placeholder="Target Link (Default: /products)" value={bannerLink} onChange={e => setBannerLink(e.target.value)} className="w-48 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:border-slate-400" />
              <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Create</button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.isArray(data) && data.map(banner => (
                <div key={banner._id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm relative group">
                  <img src={banner.imageUrl} alt={banner.title} className="w-full h-32 object-cover bg-slate-100" />
                  <div className="p-3">
                    <p className="font-bold text-slate-900 text-sm line-clamp-1">{banner.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-1">Links to: {banner.link}</p>
                  </div>
                  <button onClick={() => handleDeleteBanner(banner._id)} className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition shadow-lg text-xs font-bold">
                    Delete
                  </button>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="col-span-full p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No banners found.</div>
              )}
            </div>
          </div>
        ) : tab === 'products' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Global Product Catalog</h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Array.isArray(data) && data.map((product) => (
                    <tr key={product._id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-semibold text-slate-900">{product.title}</td>
                      <td className="px-6 py-4 font-semibold text-slate-700">${product.price}</td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDeleteProduct(product._id)} className="text-red-600 font-bold hover:text-red-700 transition">Delete Global</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'payments' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Payment Ledger</h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Transaction / Order ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {Array.isArray(data) && data.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-mono text-xs">{order._id.slice(-10).toUpperCase()}</td>
                      <td className="px-6 py-4 text-slate-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{order.user?.name}</td>
                      <td className="px-6 py-4 uppercase font-bold text-slate-500">{order.paymentMethod}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">${order.totalPrice.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold capitalize ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : order.paymentStatus === 'refunded' ? 'bg-purple-100 text-purple-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!Array.isArray(data) || data.length === 0) && (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-slate-500">No payment records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'orders' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Advanced Order Management</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.map(order => (
                <div key={order._id} className="p-0 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-wrap gap-4 justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-900 text-lg">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500">Placed: {new Date(order.createdAt).toLocaleString()} | Customer: <span className="font-semibold text-slate-700">{order.user?.name}</span> ({order.user?.email})</p>
                      <p className="text-xs text-slate-500 mt-1">Shipping Address: {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-900 text-xl">${order.totalPrice.toFixed(2)}</p>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold capitalize ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' : order.orderStatus === 'cancelled' || order.orderStatus === 'refunded' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {order.orderStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Order Items & Fulfillment</h3>
                    {order.items.map(item => (
                      <div key={item._id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 py-3 border-b border-slate-100 last:border-0 last:pb-0">
                        <div className="flex gap-4 items-center">
                          <img src={item.image || 'https://placehold.co/50x50'} alt="" className="w-12 h-12 rounded object-cover bg-slate-100" />
                          <div>
                            <p className="font-bold text-slate-900 text-sm line-clamp-1">{item.name}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity} | Price: ${item.price}</p>
                            <p className="text-xs text-slate-400">Sold by: {item.seller}</p>
                          </div>
                        </div>
                        <div className="text-right sm:text-left min-w-[120px]">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold capitalize border ${item.itemStatus === 'delivered' ? 'border-green-200 text-green-700 bg-green-50' : item.itemStatus === 'cancelled' ? 'border-red-200 text-red-700 bg-red-50' : 'border-blue-200 text-blue-700 bg-blue-50'}`}>
                            {item.itemStatus.replace('_', ' ')}
                          </span>
                          {item.trackingNumber && (
                            <p className="text-xs text-slate-500 mt-1 font-mono">Trk: {item.trackingNumber}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">No orders found.</div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default AdminDashboard;


