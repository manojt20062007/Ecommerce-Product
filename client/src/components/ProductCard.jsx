import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addToCartAsync } from '../redux/slices/cartSlice';
import { addToWishlist } from '../services/userService';
import useAuth from '../hooks/useAuth';

function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const [addingCart, setAddingCart] = useState(false);
  const [addingWishlist, setAddingWishlist] = useState(false);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart.');
      return;
    }

    setAddingCart(true);
    dispatch(addToCartAsync({
      productId: product._id,
      quantity: 1,
      size: product.sizes?.[0] || 'M',
      color: product.colors?.[0] || 'Black'
    }))
      .unwrap()
      .then(() => {
        alert('Product added to your cart successfully!');
      })
      .catch((err) => {
        console.error(err);
        alert(err || 'Failed to add to cart.');
      })
      .finally(() => {
        setAddingCart(false);
      });
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      alert('Please login to manage your wishlist.');
      return;
    }

    setAddingWishlist(true);
    try {
      await addToWishlist(product._id);
      alert('Product added to your wishlist!');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to add to wishlist.');
    } finally {
      setAddingWishlist(false);
    }
  };

  const discountedPrice = product.discount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : product.price;

  return (
    <div className="group premium-card flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md h-full">
      {/* Product Image Panel */}
      <Link to={`/products/${product._id}`} className="block relative bg-slate-50 zoom-container aspect-square w-full">
        <img
          src={product.images?.[0]?.url || 'https://placehold.co/400x400?text=Product'}
          alt={product.title}
          className="absolute inset-0 h-full w-full object-cover zoom-img"
          loading="lazy"
        />
        {/* Floating badge for discount */}
        {product.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm z-10">
            {product.discount}% Off
          </span>
        )}
        {/* Stock status indicator */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="rounded bg-white/10 border border-white/20 px-3 py-1.5 text-xs font-semibold text-white tracking-wider uppercase">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      {/* Info details */}
      <div className="p-4 flex flex-col flex-1 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span>{product.brand || 'Generic'}</span>
          <span>{product.category}</span>
        </div>

        <Link to={`/products/${product._id}`} className="block flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-yellow-600 transition-colors leading-snug">
            {product.title}
          </h3>
        </Link>

        {/* Rating and Reviews count */}
        <div className="flex items-center gap-1.5">
          <div className="flex text-yellow-400 text-xs">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i}>
                {i < Math.round(product.rating || 0) ? '★' : '☆'}
              </span>
            ))}
          </div>
          <span className="text-[10px] font-bold text-slate-400">({product.rating || '0.0'})</span>
        </div>

        {/* Pricing Layout */}
        <div className="flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-slate-900">${discountedPrice}</span>
          {product.discount > 0 && (
            <span className="text-xs text-slate-400 line-through font-medium">${product.price}</span>
          )}
        </div>

        {/* Dynamic Cart adding buttons */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleAddToCart}
            disabled={addingCart || product.stock === 0}
            className="flex-1 rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white py-2 text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>{addingCart ? 'Adding...' : 'Add'}</span>
          </button>

          <button
            onClick={handleWishlist}
            disabled={addingWishlist}
            className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-red-500 transition shadow-sm"
            title="Add to Wishlist"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
