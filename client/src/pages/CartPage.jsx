import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCartAsync, updateCartItemAsync, removeCartItemAsync, clearCartAsync } from '../redux/slices/cartSlice';

function CartPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cart, loading } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCartAsync());
  }, [dispatch]);

  const handleQuantityChange = (itemId, currentQty, delta) => {
    const nextQty = currentQty + delta;
    if (nextQty < 1) return;
    dispatch(updateCartItemAsync({ itemId, quantity: nextQty }));
  };

  const handleRemoveItem = (itemId) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
      dispatch(removeCartItemAsync(itemId));
    }
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      dispatch(clearCartAsync());
    }
  };

  const subtotal = (cart?.items || []).reduce(
    (sum, item) => sum + (item.price || item.product?.price || 0) * item.quantity,
    0
  );

  const freeShippingThreshold = 500;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingProgress = Math.min((subtotal / freeShippingThreshold) * 100, 100);
  const remainingForFreeShipping = freeShippingThreshold - subtotal;

  if (loading && (!cart || !cart.items || cart.items.length === 0)) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading shopping cart...</p>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="space-y-8 pb-12 animate-fade-in-up">
      <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm max-w-xl mx-auto space-y-5">
          <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-slate-800 text-base">Your cart is currently empty</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">Fill it with high-quality fashion essentials and explore our trending styles.</p>
          </div>
          <Link
            to="/products"
            className="inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-sm"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items List Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Free shipping banner progress tracker */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                {isFreeShipping ? (
                  <span className="text-emerald-600 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Congrats! You qualify for Free Shipping.
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-slate-900">${remainingForFreeShipping.toFixed(2)}</strong> more for FREE shipping
                  </span>
                )}
                <span className="text-[10px] text-slate-400 font-bold uppercase">Threshold: $500</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${isFreeShipping ? 'bg-emerald-500' : 'bg-yellow-500'}`}
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            {/* List Loop */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm divide-y divide-slate-100">
              {items.map((item) => {
                const itemPrice = item.price || item.product?.price || 0;
                const totalItemPrice = itemPrice * item.quantity;
                return (
                  <div key={item._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-6 first:pt-0 last:pb-0 gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <img
                        src={item.product?.images?.[0]?.url || item.image || 'https://placehold.co/150x150'}
                        alt={item.product?.title || item.name}
                        className="h-20 w-20 rounded-xl object-cover border border-slate-100 bg-slate-50 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <Link 
                          to={`/products/${item.product?._id}`} 
                          className="font-semibold text-sm text-slate-900 hover:text-yellow-600 transition-colors line-clamp-1 leading-snug"
                        >
                          {item.product?.title || item.name}
                        </Link>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {item.size && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                              Size: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                              Color: {item.color}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity controls & pricing */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                      <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-0.5">
                        <button
                          onClick={() => handleQuantityChange(item._id, item.quantity, -1)}
                          className="h-7 w-7 rounded-lg hover:bg-white text-slate-700 font-bold transition flex items-center justify-center text-xs"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item._id, item.quantity, 1)}
                          className="h-7 w-7 rounded-lg hover:bg-white text-slate-700 font-bold transition flex items-center justify-center text-xs"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start gap-4 sm:gap-1 min-w-[90px]">
                        <span className="text-sm font-bold text-slate-900">${totalItemPrice.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">(${itemPrice} each)</span>
                        <button
                          onClick={() => handleRemoveItem(item._id)}
                          className="text-xs text-red-500 hover:text-red-700 transition font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Clear Cart Action Button */}
            <button
              onClick={handleClearCart}
              className="rounded-full border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 transition shadow-sm"
            >
              Clear Entire Cart
            </button>
          </div>

          {/* Checkout pricing card column */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-6 sticky top-24">
              <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3">Order Summary</h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Bag Subtotal</span>
                  <span className="text-slate-900 font-bold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Estimated Shipping</span>
                  {isFreeShipping ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    <span className="text-slate-900 font-bold">$50.00</span>
                  )}
                </div>
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Sales Tax (10%)</span>
                  <span className="text-slate-900 font-bold">${(subtotal * 0.1).toFixed(2)}</span>
                </div>
                
                <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total Price</span>
                  <span className="text-lg font-extrabold text-slate-900">
                    ${(subtotal + (isFreeShipping ? 0 : 50) + subtotal * 0.1).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-slate-950/10"
                >
                  <span>Proceed to Checkout</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
                
                <Link
                  to="/products"
                  className="block text-center text-xs font-bold text-slate-500 hover:text-slate-800 transition py-1"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
