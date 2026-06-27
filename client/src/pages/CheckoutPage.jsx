import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { createRazorpayOrder, verifyRazorpayPayment } from '../services/paymentService';
import useAuth from '../hooks/useAuth';

function CheckoutPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1: Shipping Address, 2: Payment & Review
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState(null);

  const [orderData, setOrderData] = useState({
    shippingAddress: {
      fullName: user?.name || '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India'
    },
    billingAddress: null,
    paymentMethod: 'cod',
    error: null
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [isAuthenticated, navigate]);

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      setCart(response.data.data);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setCart({ items: [] });
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error('Razorpay SDK load failed'));
      document.body.appendChild(script);
    });

  const handleAddressChange = (field, value) => {
    setOrderData((prev) => ({
      ...prev,
      shippingAddress: { ...prev.shippingAddress, [field]: value }
    }));
  };

  const summary = useMemo(() => {
    const itemsPrice = cart?.items.reduce((sum, item) => {
      const price = item.price || item.product?.price || 0;
      return sum + price * item.quantity;
    }, 0) || 0;
    
    const shippingPrice = itemsPrice > 500 ? 0 : 50;
    const taxPrice = Number((itemsPrice * 0.1).toFixed(2));
    let totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
    
    let discount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        discount = (itemsPrice * appliedCoupon.discountValue) / 100;
      } else {
        discount = appliedCoupon.discountValue;
      }
      if (discount > itemsPrice) discount = itemsPrice;
      totalPrice = Number((totalPrice - discount).toFixed(2));
    }

    return { itemsPrice, shippingPrice, taxPrice, totalPrice, discount };
  }, [cart, appliedCoupon]);

  const validateShippingForm = () => {
    const { fullName, phone, addressLine1, city, state, postalCode } = orderData.shippingAddress;
    if (!fullName || !phone || !addressLine1 || !city || !state || !postalCode) {
      setOrderData((prev) => ({ ...prev, error: 'Please fill out all required shipping fields.' }));
      return false;
    }
    setOrderData((prev) => ({ ...prev, error: null }));
    return true;
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode) return;
    
    try {
      setCouponLoading(true);
      setCouponError(null);
      const res = await api.post('/coupons/apply', { code: couponCode, orderAmount: summary.itemsPrice });
      // The backend returns { discountAmount, newTotal, code, couponId }
      // But we calculate it locally via appliedCoupon state for reactivity
      // Let's just fetch the coupon details or trust the backend's validation
      setAppliedCoupon({
        _id: res.data.data.couponId,
        code: res.data.data.code,
        discountType: res.data.data.discountAmount === summary.itemsPrice ? 'fixed' : 'fixed', // We'll just force the fixed discount amount returned
        discountValue: res.data.data.discountAmount
      });
      setCouponCode('');
    } catch (err) {
      setCouponError(err?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleNextStep = () => {
    if (validateShippingForm()) {
      setCurrentStep(2);
    }
  };

  const handlePlaceOrder = async () => {
    if (!cart || cart.items.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    try {
      setLoading(true);
      setOrderData((prev) => ({ ...prev, error: null }));

      const payload = {
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress || orderData.shippingAddress,
        paymentMethod: orderData.paymentMethod,
        coupon: appliedCoupon?._id || undefined
      };

      const response = await api.post('/orders', payload);
      const order = response.data.data;

      if (orderData.paymentMethod === 'razorpay') {
        await loadRazorpayScript();

        const paymentOrderResponse = await createRazorpayOrder(order._id);
        const paymentData = paymentOrderResponse.data.data;

        const options = {
          key: paymentData.key,
          amount: paymentData.amount * 100,
          currency: paymentData.currency,
          name: 'FashionMart',
          description: 'Secure Order Payment',
          order_id: paymentData.razorpayOrderId,
          handler: (response) => handlePaymentSuccess(response, order._id),
          prefill: {
            name: user?.name,
            email: user?.email,
            contact: orderData.shippingAddress.phone
          },
          theme: {
            color: '#0f172a'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        navigate(`/order-success/${order._id}`);
      }
    } catch (err) {
      console.error('Failed to place order:', err);
      setOrderData((prev) => ({ ...prev, error: err?.message || 'Failed to place order.' }));
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (response, orderId) => {
    try {
      await verifyRazorpayPayment({
        orderId,
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature
      });
      navigate(`/order-success/${orderId}`);
    } catch (err) {
      console.error('Payment verification failed:', err);
      alert(err?.message || 'Payment verification failed.');
    }
  };

  if (!cart) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading checkout details...</p>
    </div>
  );

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h1 className="text-2xl font-bold text-slate-800">Checkout is empty</h1>
        <p className="text-slate-500 text-sm">Add clothing pieces to your cart before proceeding to checkout.</p>
        <Link to="/products" className="inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-sm">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-fade-in-up max-w-6xl mx-auto">
      
      {/* Checkout step Indicators header */}
      <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
        <button 
          onClick={() => currentStep > 1 && setCurrentStep(1)}
          className={`flex items-center gap-2 font-bold text-xs transition ${currentStep === 1 ? 'text-slate-900' : 'text-slate-400'}`}
        >
          <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${currentStep === 1 ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'}`}>1</span>
          <span>Shipping Address</span>
        </button>
        <div className="h-0.5 w-16 bg-slate-200" />
        <button 
          disabled={currentStep === 1}
          className={`flex items-center gap-2 font-bold text-xs transition ${currentStep === 2 ? 'text-slate-900' : 'text-slate-400'}`}
        >
          <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${currentStep === 2 ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'}`}>2</span>
          <span>Payment & Review</span>
        </button>
      </div>

      {orderData.error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 max-w-3xl mx-auto flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <span>{orderData.error}</span>
        </div>
      )}

      {/* Checkout split grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Forms Left Panel */}
        <div className="lg:col-span-8 space-y-6">
          
          {currentStep === 1 ? (
            /* STEP 1: Shipping Addresses Form */
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Shipping Address</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Receiver Name</label>
                  <input
                    type="text"
                    placeholder="Full name of recipient"
                    value={orderData.shippingAddress.fullName}
                    onChange={(e) => handleAddressChange('fullName', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Number</label>
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={orderData.shippingAddress.phone}
                    onChange={(e) => handleAddressChange('phone', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Country</label>
                  <input
                    type="text"
                    value={orderData.shippingAddress.country}
                    onChange={(e) => handleAddressChange('country', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Street Address</label>
                  <input
                    type="text"
                    placeholder="Flat / House no. / Street address"
                    value={orderData.shippingAddress.addressLine1}
                    onChange={(e) => handleAddressChange('addressLine1', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Apartment / Land Mark (Optional)</label>
                  <input
                    type="text"
                    placeholder="Suite, unit, building, floor, etc."
                    value={orderData.shippingAddress.addressLine2}
                    onChange={(e) => handleAddressChange('addressLine2', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">City</label>
                  <input
                    type="text"
                    placeholder="City"
                    value={orderData.shippingAddress.city}
                    onChange={(e) => handleAddressChange('city', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">State / Province</label>
                  <input
                    type="text"
                    placeholder="State"
                    value={orderData.shippingAddress.state}
                    onChange={(e) => handleAddressChange('state', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">ZIP / Postal Code</label>
                  <input
                    type="text"
                    placeholder="Postal code"
                    value={orderData.shippingAddress.postalCode}
                    onChange={(e) => handleAddressChange('postalCode', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="rounded-full bg-slate-900 px-8 py-3 text-xs font-bold text-white hover:bg-slate-800 transition flex items-center gap-1.5 shadow"
                >
                  <span>Continue to Payment</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            /* STEP 2: Payments Selector & Reviews */
            <div className="space-y-6">
              
              {/* Payment Methods */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Payment Method</h2>
                
                <div className="grid gap-3">
                  <label className={`flex items-center justify-between p-4 rounded-2xl border transition cursor-pointer ${
                    orderData.paymentMethod === 'cod' ? 'border-yellow-500 bg-yellow-50/20' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={orderData.paymentMethod === 'cod'}
                        onChange={(e) => setOrderData((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                        className="h-4 w-4 text-slate-900 accent-slate-900"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Cash on Delivery (COD)</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Pay in cash when your delivery package arrives at your home.</div>
                      </div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center justify-between p-4 rounded-2xl border transition cursor-pointer ${
                    orderData.paymentMethod === 'razorpay' ? 'border-yellow-500 bg-yellow-50/20' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value="razorpay"
                        checked={orderData.paymentMethod === 'razorpay'}
                        onChange={(e) => setOrderData((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                        className="h-4 w-4 text-slate-900 accent-slate-900"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Online Card / UPI (Razorpay)</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Secure payment using card, net banking, wallets, or UPI scan.</div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Items Summary list */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Review Order Items</h2>
                <div className="divide-y divide-slate-100">
                  {cart.items.map((item) => (
                    <div key={item._id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                      <img
                        src={item.product?.images?.[0]?.url || item.image || 'https://placehold.co/100x100'}
                        alt={item.product?.title || item.name}
                        className="h-14 w-14 rounded-lg object-cover border border-slate-100 bg-slate-50"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-xs text-slate-900 truncate leading-snug">
                          {item.product?.title || item.name}
                        </h4>
                        <div className="flex gap-2 pt-0.5">
                          <span className="text-[10px] text-slate-400 font-bold">Qty: {item.quantity}</span>
                          {item.size && <span className="text-[10px] text-slate-400 font-bold">Size: {item.size}</span>}
                          {item.color && <span className="text-[10px] text-slate-400 font-bold">Color: {item.color}</span>}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-900">
                        ${((item.price || item.product?.price || 0) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Actions */}
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="rounded-full border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition flex items-center gap-1 bg-white"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                  </svg>
                  <span>Edit Shipping Details</span>
                </button>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="rounded-full bg-slate-900 px-8 py-3 text-xs font-bold text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 transition shadow-lg shadow-slate-950/10 flex items-center gap-1.5"
                >
                  <span>{loading ? 'Processing Order...' : 'Confirm & Place Order'}</span>
                  {!loading && (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pricing Invoice Right Panel */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-6 sticky top-24">
            
            {/* Promo Code Input */}
            <div>
              <h3 className="font-bold text-sm text-slate-900 pb-2">Apply Promo Code</h3>
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  disabled={!!appliedCoupon || couponLoading}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold focus:outline-none focus:border-slate-400 disabled:bg-slate-50 uppercase"
                />
                {!appliedCoupon ? (
                  <button
                    type="submit"
                    disabled={couponLoading || !couponCode}
                    className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponError(null);
                    }}
                    className="rounded-xl border border-red-200 text-red-600 px-4 py-2 text-xs font-bold hover:bg-red-50 transition bg-white"
                  >
                    Remove
                  </button>
                )}
              </form>
              {couponError && <p className="text-red-500 text-[10px] mt-2 font-medium">{couponError}</p>}
              {appliedCoupon && <p className="text-emerald-600 text-[10px] mt-2 font-bold">Code {appliedCoupon.code} applied successfully!</p>}
            </div>

            <div className="border-t border-slate-100"></div>

            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3">Checkout Receipt</h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between text-slate-500 font-medium">
                <span>Items Subtotal</span>
                <span className="text-slate-900 font-bold">${summary.itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 font-medium">
                <span>Shipping Fee</span>
                {summary.shippingPrice === 0 ? (
                  <span className="text-emerald-600 font-bold">FREE</span>
                ) : (
                  <span className="text-slate-900 font-bold">${summary.shippingPrice.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between text-slate-500 font-medium">
                <span>Estimated Tax (10%)</span>
                <span className="text-slate-900 font-bold">${summary.taxPrice.toFixed(2)}</span>
              </div>
              
              {summary.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Promo Discount ({appliedCoupon?.code})</span>
                  <span>-${summary.discount.toFixed(2)}</span>
                </div>
              )}
            </div>
            
            <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                <span className="text-sm font-bold text-slate-900">Grand Total</span>
                <span className="text-lg font-extrabold text-slate-900">
                  ${summary.totalPrice.toFixed(2)}
                </span>
            </div>

            {currentStep === 1 && (
              <button
                type="button"
                onClick={handleNextStep}
                className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 text-xs transition flex items-center justify-center gap-1 shadow-md"
              >
                <span>Proceed to Payment</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </button>
            )}

            {currentStep === 2 && (
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-3 text-xs transition flex items-center justify-center gap-1 shadow-lg shadow-slate-950/10"
              >
                <span>{loading ? 'Processing Order...' : 'Confirm & Place Order'}</span>
              </button>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0V10.5m-2.25 10.5h13.5c.621 0 1.125-.504 1.125-1.125V11.25c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v8.25c0 .621.504 1.125 1.125 1.125z" />
              </svg>
              <span>SSL Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
