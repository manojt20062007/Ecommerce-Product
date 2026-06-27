import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProfile, getUserOrders, getWishlist, getAddresses, removeFromWishlist, deleteAddress, requestRefund } from '../services/userService';
import useAuth from '../hooks/useAuth';
import ProductCard from '../components/ProductCard';

function DashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, wRes, aRes] = await Promise.all([
        fetchProfile(),
        getUserOrders(),
        getWishlist(),
        getAddresses()
      ].map(p => p.catch(e => ({ error: true, data: { data: [] } }))));

      if (!pRes?.error) setProfile(pRes.data?.data || pRes.data || null);
      if (!oRes?.error) setOrders(oRes.data?.data || oRes.data || []);
      if (!wRes?.error) setWishlist(wRes.data?.data || wRes.data || []);
      if (!aRes?.error) setAddresses(aRes.data?.data || aRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard logs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      await removeFromWishlist(productId);
      const res = await getWishlist();
      setWishlist(res.data?.data || res.data || []);
      alert('Removed item from your wishlist.');
    } catch (err) {
      console.error(err);
      alert('Failed to update wishlist.');
    }
  };

  const handleRequestRefund = async (orderId) => {
    if (!window.confirm('Are you sure you want to request a refund for this order?')) return;
    try {
      await requestRefund(orderId, 'Customer requested refund from dashboard.');
      alert('Refund request submitted successfully.');
      // Refresh orders
      const res = await getUserOrders();
      setOrders(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to submit refund request.');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Delete this saved address?')) {
      try {
        await deleteAddress(addressId);
        const res = await getAddresses();
        setAddresses(res.data?.data || res.data || []);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading account dashboard...</p>
    </div>
  );

  const displayUserName = profile?.name || user?.name || 'Customer';
  const displayUserEmail = profile?.email || user?.email || '';

  const tabs = [
    { id: 'orders', label: 'Order History', icon: '📦' },
    { id: 'wishlist', label: 'My Wishlist', icon: '❤️' },
    { id: 'addresses', label: 'Saved Addresses', icon: '📍' },
    { id: 'settings', label: 'Account Profile', icon: '👤' }
  ];

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto animate-fade-in-up">

      {/* Upper Account Banner Grid */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-xl font-extrabold shadow border border-slate-100">
            {displayUserName[0]?.toUpperCase()}
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-extrabold text-slate-900">{displayUserName}</h1>
            <p className="text-xs text-slate-400 font-medium">{displayUserEmail}</p>
          </div>
        </div>

        <span className="rounded-full bg-yellow-500/10 border border-yellow-500/20 px-4.5 py-1 text-xs font-bold text-yellow-600 capitalize">
          {profile?.role || 'Customer'} Account
        </span>
      </div>

      {/* Account Navigation Grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Left Side Tab selectors */}
        <aside className="md:col-span-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm flex flex-row md:flex-col gap-1 overflow-x-auto scrollbar-none">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 flex-shrink-0 md:flex-shrink-1 ${activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Right Side Content Panel */}
        <section className="md:col-span-9">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm min-h-[40vh]">

            {activeTab === 'orders' && (
              /* TAB 1: Orders Timeline list */
              <div className="space-y-6">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Purchase History</h3>

                {orders.length === 0 ? (
                  <div className="text-center py-12 space-y-2">
                    <p className="text-xs text-slate-500">You haven't placed any purchases yet.</p>
                    <Link to="/products" className="inline-flex text-xs font-bold text-yellow-600 hover:underline">
                      Start browsing products →
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.map((o) => {
                      const statusColors = {
                        pending: 'text-amber-600 bg-amber-50 border-amber-100',
                        processing: 'text-blue-600 bg-blue-50 border-blue-100',
                        shipped: 'text-indigo-600 bg-indigo-50 border-indigo-100',
                        delivered: 'text-emerald-600 bg-emerald-50 border-emerald-100',
                        cancelled: 'text-rose-600 bg-rose-50 border-rose-100'
                      };
                      const colorClass = statusColors[o.orderStatus?.toLowerCase()] || 'text-slate-600 bg-slate-50 border-slate-100';

                      return (
                        <div key={o._id} className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">Order #{o._id.slice(-8).toUpperCase()}</span>
                              <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold capitalize ${colorClass}`}>
                                {o.orderStatus}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-medium">Placed on: {new Date(o.createdAt).toLocaleDateString()}</p>
                          </div>

                          <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start w-full sm:w-auto gap-4">
                            <span className="text-sm font-extrabold text-slate-900">${o.totalPrice.toFixed(2)}</span>
                            <div className="flex items-center gap-3">
                              {o.paymentMethod === 'razorpay' && 
                               o.paymentStatus === 'paid' && 
                               !o.refundRequested && 
                               ['cancelled', 'return_requested', 'returned'].includes(o.orderStatus?.toLowerCase()) && (
                                <button
                                  onClick={() => handleRequestRefund(o._id)}
                                  className="text-xs font-bold text-rose-600 hover:text-rose-700 transition"
                                >
                                  Request Refund
                                </button>
                              )}
                              {o.refundRequested && (
                                <span className="text-xs font-bold text-slate-400">Refund Pending</span>
                              )}
                              <Link
                                to={`/order-success/${o._id}`}
                                className="text-xs font-bold text-yellow-600 hover:text-yellow-700 transition"
                              >
                                View Details
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              /* TAB 2: Wishlist Grid */
              <div className="space-y-6">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">My Wardrobe Wishlist</h3>

                {wishlist.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-xs text-slate-500">Your wishlist is currently empty.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {wishlist.map((item) => (
                      <ProductCard key={item._id} product={item} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              /* TAB 3: Saved Addresses list */
              <div className="space-y-6">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Saved Addresses</h3>

                {addresses.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-xs text-slate-500">No addresses saved yet.</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {addresses.map((a) => (
                      <div key={a._id} className="rounded-2xl border border-slate-200/80 p-4 shadow-sm relative flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-500 uppercase">
                            {a.label || 'Home'}
                          </span>
                          <div className="text-xs text-slate-700 leading-relaxed pt-1">
                            {a.addressLine1}, {a.city}, {a.state} - {a.postalCode}
                          </div>
                        </div>
                        <div className="flex justify-end pt-2 border-t border-slate-100">
                          <button
                            onClick={() => handleDeleteAddress(a._id)}
                            className="text-xs font-bold text-red-500 hover:text-red-700 transition"
                          >
                            Delete Address
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              /* TAB 4: Profile Settings readouts */
              <div className="space-y-6 max-w-md">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">Profile Information</h3>

                <div className="space-y-4.5 text-xs text-slate-600">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account ID</span>
                    <div className="rounded-xl bg-slate-50 px-4 py-2.5 font-mono text-slate-800">{profile?._id || user?.id}</div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Profile Name</span>
                    <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-slate-800">{displayUserName}</div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</span>
                    <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-slate-800">{displayUserEmail}</div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Role</span>
                    <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-slate-800 capitalize">{profile?.role || 'Customer'}</div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;
