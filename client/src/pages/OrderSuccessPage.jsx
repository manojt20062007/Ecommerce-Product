import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getOrderById, returnOrderItem, cancelOrder } from '../services/orderService';
import useAuth from '../hooks/useAuth';

function OrderSuccessPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confettiPieces, setConfettiPieces] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const loadOrder = async () => {
      try {
        const response = await getOrderById(id);
        setOrder(response.data.data);
      } catch (err) {
        console.error('Failed to load order success info:', err);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();

    // Create programmatically random confetti pieces
    const pieces = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100, // percentage width
      size: Math.random() * 8 + 4, // px size
      delay: Math.random() * 1.5, // seconds
      color: ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 5)]
    }));
    setConfettiPieces(pieces);
  }, [id, isAuthenticated, navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleReturn = async (itemId) => {
    if (!window.confirm('Are you sure you want to return this item?')) return;
    try {
      await returnOrderItem(order._id, itemId);
      const response = await getOrderById(id);
      setOrder(response.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initiate return.');
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this entire order?')) return;
    try {
      await cancelOrder(order._id);
      const response = await getOrderById(id);
      setOrder(response.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order.');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <p className="text-sm font-semibold text-slate-500 animate-pulse">Confirming order details...</p>
    </div>
  );

  if (!order) return (
    <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm max-w-xl mx-auto space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Order not found</h2>
      <p className="text-slate-500 text-sm">We could not locate this order invoice in our database logs.</p>
      <Link to="/dashboard" className="inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition">
        Go to Dashboard
      </Link>
    </div>
  );

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto relative animate-fade-in-up">
      {/* Floating Confetti Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-96">
        {confettiPieces.map((piece) => (
          <div
            key={piece.id}
            className="absolute animate-float rounded-full opacity-0"
            style={{
              left: `${piece.left}%`,
              width: `${piece.size}px`,
              height: `${piece.size}px`,
              backgroundColor: piece.color,
              bottom: '0px',
              animationDelay: `${piece.delay}s`
            }}
          />
        ))}
      </div>

      {/* Main success panel */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 sm:p-10 shadow-sm space-y-8 print:border-none print:shadow-none print:p-0">
        
        {/* Banner header */}
        <div className="text-center space-y-3">
          <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-500 border border-emerald-100 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Order Confirmed!</h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Thank you for shopping with us. Your purchase has been logged, and we have begun preparing your package.
          </p>
        </div>

        {/* Info invoice cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Order Details */}
          <div className="rounded-2xl border border-slate-200/60 p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Invoice Summary</h3>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Order Number</span>
                <span className="font-semibold text-slate-900 truncate max-w-[150px]">{order._id}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Status</span>
                <span className="font-semibold text-amber-600 capitalize bg-amber-50 px-2 py-0.5 rounded-full text-[10px]">
                  {order.orderStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-semibold text-slate-900 capitalize">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status</span>
                <span className="font-semibold text-emerald-600 capitalize bg-emerald-50 px-2 py-0.5 rounded-full text-[10px]">
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address details */}
          <div className="rounded-2xl border border-slate-200/60 p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Delivery Address</h3>
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-900">{order.shippingAddress.fullName}</div>
              <div>{order.shippingAddress.addressLine1}</div>
              {order.shippingAddress.addressLine2 && <div>{order.shippingAddress.addressLine2}</div>}
              <div>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}</div>
              <div className="uppercase font-medium text-[10px] tracking-wider text-slate-400 mt-1">{order.shippingAddress.country}</div>
              <div className="pt-1.5 border-t border-slate-100 mt-2 text-slate-500 font-medium">Phone: {order.shippingAddress.phone}</div>
            </div>
          </div>
        </div>

        {/* Ordered items details */}
        <div className="rounded-2xl border border-slate-200/60 p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Purchased Items</h3>
          
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.product} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <img
                  src={item.image || 'https://placehold.co/100x100'}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover border border-slate-100 bg-slate-50 flex-shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h4 className="font-semibold text-xs text-slate-900 truncate leading-snug">{item.name}</h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded">Qty: {item.quantity}</span>
                    {item.size && <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded">Size: {item.size}</span>}
                    {item.color && <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded">Color: {item.color}</span>}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${
                      item.itemStatus === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                      item.itemStatus === 'cancelled' ? 'bg-rose-100 text-rose-700' :
                      item.itemStatus === 'return_requested' ? 'bg-amber-100 text-amber-700' :
                      item.itemStatus === 'returned' ? 'bg-purple-100 text-purple-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {item.itemStatus ? item.itemStatus.replace('_', ' ') : 'ordered'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 text-right font-bold text-xs text-slate-900">
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                  {item.itemStatus === 'delivered' && (
                    <button 
                      onClick={() => handleReturn(item._id)}
                      className="text-[10px] font-bold text-rose-600 hover:text-rose-700 underline underline-offset-2 transition"
                    >
                      Return Item
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline text-xs text-slate-500 font-medium">
            <span>Amount Charged</span>
            <span className="text-base font-extrabold text-slate-900">${order.totalPrice.toFixed(2)}</span>
          </div>
        </div>

        {/* Buttons actions */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-4 border-t border-slate-100 print:hidden">
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => navigate('/products')}
              className="flex-1 sm:flex-none rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 text-xs transition shadow-sm"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 sm:flex-none rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold py-3 px-6 text-xs transition shadow-sm"
            >
              Go to Dashboard
            </button>
          </div>

          <div className="flex items-center gap-3">
            {['ordered', 'packed'].includes(order.orderStatus) && (
              <button
                onClick={handleCancelOrder}
                className="px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold rounded-lg text-sm transition"
              >
                Cancel Order
              </button>
            )}
            <button
              onClick={handlePrint}
              className="w-full sm:w-auto rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 py-3 px-6 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.82l-.24 2.185a.75.75 0 01-.74.68H5.215a.75.75 0 01-.74-.68l-.24-2.185m12.484 0l.24 2.185a.75.75 0 01-.74.68h-1.025a.75.75 0 01-.74-.68l-.24-2.185m0 0a2.25 2.25 0 001.35-2.086V7.5a2.25 2.25 0 00-2.25-2.25h-6.75a2.25 2.25 0 00-2.25 2.25v4.25a2.25 2.25 0 001.35 2.086m0 0a2.25 2.25 0 01-1.35 2.086V19.5h11.25v-1.086a2.25 2.25 0 01-1.35-2.086z" />
              </svg>
              <span>Print Invoice Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
