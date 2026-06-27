import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import ProductFormModal from '../components/ProductFormModal';
import SupportInbox from '../components/SupportInbox';
import { getSellerProducts, deleteSellerProduct, getSellerOrders, updateSellerOrderItemStatus, getSellerProfile, getSellerAnalytics, getSellerCoupons, createSellerCoupon, deleteSellerCoupon } from '../services/sellerService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function SellerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storeInfo, setStoreInfo] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [couponForm, setCouponForm] = useState({ code: '', discountType: 'percentage', discountValue: '', minimumOrderAmount: '0', usageLimit: '' });

  useEffect(() => {
    if (user?.role !== 'seller') return;
    fetchData(tab);
  }, [tab, user]);

  const fetchData = async (tabName) => {
    setLoading(true);
    try {
      if (tabName === 'products') {
        const response = await getSellerProducts();
        setData(response.data.data || []);
      } else if (tabName === 'orders') {
        const response = await getSellerOrders();
        setData(response.data.data || []);
      } else if (tabName === 'overview') {
        const profileRes = await getSellerProfile();
        setStoreInfo(profileRes.data.data);

        const prodRes = await getSellerProducts();
        const orderRes = await getSellerOrders();
        const analyticsRes = await getSellerAnalytics();

        const productsCount = prodRes.data.data?.length || 0;
        const ordersCount = orderRes.data.data?.length || 0;

        setData({
          productsCount,
          ordersCount,
          revenue: analyticsRes.data.data.totalRevenue,
          revenueChart: analyticsRes.data.data.revenueChart
        });
      } else if (tabName === 'payouts') {
        const analyticsRes = await getSellerAnalytics();
        setData(analyticsRes.data.data.payouts || []);
      } else if (tabName === 'coupons') {
        const couponsRes = await getSellerCoupons();
        setData(couponsRes.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteSellerProduct(id);
      fetchData('products');
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, itemId, nextStatus, trackingData = {}) => {
    try {
      await updateSellerOrderItemStatus(orderId, itemId, { itemStatus: nextStatus, ...trackingData });
      fetchData('orders');
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  if (user?.role !== 'seller') {
    return (
      <div className="mx-auto max-w-4xl mt-12 rounded-2xl bg-red-50 p-8 border border-red-100 text-center shadow-sm">
        <h2 className="text-xl font-bold text-red-700 mb-2">Request Submitted</h2>
        <p className="text-red-600">After Approval Of Admin You will be Able to sell your Product.</p>
        <p className="text-red-600">Please Wait For Approval.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 animate-fade-in-up pb-12 mt-8 px-4">
      <div className="rounded-3xl bg-blue-900 text-white p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_70%_50%,rgba(59,130,246,0.2),transparent)] pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Seller Dashboard</h1>
          <p className="mt-2 text-blue-200 max-w-lg">
            {storeInfo?.storeName ? `Welcome to ${storeInfo.storeName}` : 'Manage your store inventory, incoming orders, and track your revenue.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 sm:gap-4 border-b border-slate-200">
        {['overview', 'products', 'orders', 'payouts', 'coupons', 'inbox'].map((tabName) => (
          <button
            key={tabName}
            onClick={() => setTab(tabName)}
            className={`px-5 py-3 font-bold capitalize transition text-sm sm:text-base border-b-2 ${tab === tabName
              ? 'border-blue-500 text-slate-900'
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
            <h2 className="text-xl font-bold text-slate-900">Store Overview</h2>
            {!storeInfo?.isSellerActive && (
              <div className="p-4 bg-yellow-50 text-yellow-800 border border-yellow-200 rounded-xl text-sm font-semibold">
                Your seller account is pending admin approval. Your products will not be visible to customers yet.
              </div>
            )}
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Revenue</p>
                <p className="text-3xl font-extrabold text-slate-900">${(data?.revenue || 0).toFixed(2)}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Orders</p>
                <p className="text-3xl font-extrabold text-slate-900">{data?.ordersCount || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Products</p>
                <p className="text-3xl font-extrabold text-slate-900">{data?.productsCount || 0}</p>
              </div>
            </div>

            {/* Chart */}
            <div className="pt-6 border-t border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Revenue Over Time</h3>
              <div className="h-[300px] w-full">
                {data?.revenueChart?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.revenueChart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dx={-10} tickFormatter={(val) => `$${val}`} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                    <p className="text-slate-400 text-sm font-semibold">No revenue data available yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === 'products' ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl font-bold text-slate-900">My Products ({Array.isArray(data) ? data.length : 0})</h2>
              <button
                onClick={openAddModal}
                className="rounded-full bg-blue-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-blue-700 transition shadow-sm"
              >
                + Add New Product
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Array.isArray(data) && data.map((product) => (
                    <tr key={product._id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-3">
                          <img src={product.images?.[0]?.url || 'https://placehold.co/50x50'} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                          <span className="line-clamp-1 max-w-[200px]">{product.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">${product.price}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold capitalize ${product.status === 'approved' ? 'bg-green-100 text-green-700' : product.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {product.status || 'pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <button onClick={() => openEditModal(product)} className="text-blue-600 font-bold hover:text-blue-700 transition">Edit</button>
                        <button onClick={() => handleDeleteProduct(product._id)} className="text-red-600 font-bold hover:text-red-700 transition">Delete</button>
                      </td>
                    </tr>
                  ))}
                  {(!Array.isArray(data) || data.length === 0) && (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No products found. Start by adding a new one.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'orders' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">My Customer Orders</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.map((order) => (
                <div key={order._id} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-900">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="font-bold text-slate-900">Total: ${(order.sellerSubtotal || 0).toFixed(2)}</p>
                  </div>
                  <div className="p-4 space-y-4">
                    {(order.items || []).map(item => (
                      <div key={item._id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                        <div className="flex gap-4 items-center">
                          <img src={item.image || 'https://placehold.co/50x50'} className="w-12 h-12 rounded bg-slate-100 object-cover" />
                          <div>
                            <p className="text-sm font-bold text-slate-800">{item.name}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity} | {item.size || 'N/A'} | {item.color || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${item.itemStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                            item.itemStatus === 'cancelled' ? 'bg-red-100 text-red-700' :
                              item.itemStatus === 'return_requested' ? 'bg-orange-100 text-orange-700' :
                                item.itemStatus === 'returned' ? 'bg-purple-100 text-purple-700' :
                                  'bg-blue-100 text-blue-700'
                            }`}>
                            {item.itemStatus ? item.itemStatus.replace('_', ' ') : 'ordered'}
                          </span>
                          <select
                            value={item.itemStatus || 'ordered'}
                            disabled={['delivered', 'cancelled', 'returned'].includes(item.itemStatus)}
                            onChange={(e) => handleUpdateOrderStatus(order._id, item._id, e.target.value)}
                            className={`text-xs font-bold bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none transition ${['delivered', 'cancelled', 'returned'].includes(item.itemStatus)
                              ? 'text-slate-400 bg-slate-50 cursor-not-allowed opacity-70'
                              : 'text-slate-700 focus:ring-2 focus:ring-blue-500/20 cursor-pointer'
                              }`}
                          >
                            <option value="ordered" disabled={['packed', 'shipped', 'return_requested'].includes(item.itemStatus)}>Ordered</option>
                            <option value="packed" disabled={['shipped', 'return_requested'].includes(item.itemStatus)}>Packed</option>
                            <option value="shipped" disabled={item.itemStatus === 'return_requested'}>Shipped</option>
                            <option value="delivered" disabled={item.itemStatus === 'return_requested'}>Delivered</option>
                            <option value="cancelled" disabled={['shipped', 'delivered', 'returned', 'return_requested'].includes(item.itemStatus)}>Cancelled</option>
                            <option value="return_requested" disabled>Return Requested</option>
                            <option value="returned" disabled={item.itemStatus !== 'return_requested'}>Returned</option>
                          </select>
                        </div>
                        {/* Tracking Input Fields */}
                        {['packed', 'shipped'].includes(item.itemStatus) && (
                          <div className="w-full mt-3 flex flex-wrap gap-2 items-center bg-slate-100 p-3 rounded-xl border border-slate-200">
                            <input
                              type="text"
                              placeholder="Courier Service"
                              defaultValue={item.courierService || ''}
                              id={`courier-${item._id}`}
                              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 outline-none flex-1 min-w-[120px]"
                            />
                            <input
                              type="text"
                              placeholder="Tracking Number"
                              defaultValue={item.trackingNumber || ''}
                              id={`tracking-${item._id}`}
                              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 outline-none flex-1 min-w-[120px]"
                            />
                            <button
                              onClick={() => {
                                const courier = document.getElementById(`courier-${item._id}`).value;
                                const tracking = document.getElementById(`tracking-${item._id}`).value;
                                handleUpdateOrderStatus(order._id, item._id, item.itemStatus, { courierService: courier, trackingNumber: tracking });
                              }}
                              className="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition"
                            >
                              Save Tracking
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {(!Array.isArray(data) || data.length === 0) && (
                <p className="text-center py-8 text-slate-500">No incoming orders yet.</p>
              )}
            </div>
          </div>
        ) : tab === 'payouts' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Payout History</h2>
            <div className="space-y-4">
              {Array.isArray(data) && data.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                  No payouts processed yet.
                </div>
              ) : (
                Array.isArray(data) && data.map(payout => (
                  <div key={payout._id} className="flex justify-between items-center rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                      <p className="font-bold text-slate-900">Payout #{payout._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500 mt-1">{new Date(payout.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">${payout.amount.toFixed(2)}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${payout.status === 'completed' ? 'bg-green-100 text-green-700' :
                        payout.status === 'failed' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                        {payout.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : tab === 'inbox' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Customer Support Inbox</h2>
            <SupportInbox />
          </div>
        ) : tab === 'coupons' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">My Promo Codes</h2>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Create New Coupon</h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createSellerCoupon(couponForm);
                  setCouponForm({ code: '', discountType: 'percentage', discountValue: '', minimumOrderAmount: '0', usageLimit: '' });
                  fetchData('coupons');
                } catch (err) {
                  alert(err.response?.data?.message || 'Failed to create coupon');
                }
              }} className="flex flex-wrap gap-4 items-end">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Code</label>
                  <input type="text" value={couponForm.code} onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Type</label>
                  <select value={couponForm.discountType} onChange={e => setCouponForm({ ...couponForm, discountType: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
                    <option value="percentage">Percentage %</option>
                    <option value="fixed">Fixed Amount $</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Value</label>
                  <input type="number" value={couponForm.discountValue} onChange={e => setCouponForm({ ...couponForm, discountValue: e.target.value })} required className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <button type="submit" className="bg-slate-900 text-white font-bold px-6 py-2 rounded-xl hover:bg-slate-800 transition h-[38px]">
                    Create
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-4">
              {Array.isArray(data) && data.map(coupon => (
                <div key={coupon._id} className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div>
                    <p className="font-extrabold text-lg text-slate-900 tracking-wider">{coupon.code}</p>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`}
                    </p>
                  </div>
                  <button onClick={async () => {
                    if (window.confirm('Delete coupon?')) {
                      await deleteSellerCoupon(coupon._id);
                      fetchData('coupons');
                    }
                  }} className="text-red-600 font-bold text-sm hover:text-red-700">Delete</button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={editingProduct}
        onSave={() => fetchData('products')}
        isSellerMode={true}
      />
    </div>
  );
}

export default SellerDashboard;
