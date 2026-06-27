import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { getProductById } from '../services/productService';
import { addToCartAsync } from '../redux/slices/cartSlice';
import { addToWishlist } from '../services/userService';
import useAuth from '../hooks/useAuth';

function ProductDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [addingWishlist, setAddingWishlist] = useState(false);

  // Selector states
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await getProductById(id);
      const data = res.data.data || res.data || null;
      setProduct(data);
      if (data) {
        // Initialize selections
        setSelectedSize(data.sizes?.[0] || 'M');
        setSelectedColor(data.colors?.[0] || 'Black');
        setActiveImage(data.images?.[0]?.url || 'https://placehold.co/600x600');
      }
    } catch (err) {
      console.error('Failed to load product details', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      alert('Please login to add items to your cart.');
      return;
    }
    
    setAdding(true);
    dispatch(addToCartAsync({
      productId: product._id,
      quantity,
      size: selectedSize,
      color: selectedColor
    }))
      .unwrap()
      .then(() => {
        alert('Product added to cart!');
      })
      .catch((err) => {
        console.error(err);
        alert(err || 'Failed to add item to cart.');
      })
      .finally(() => {
        setAdding(false);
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

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading product details...</p>
    </div>
  );
  
  if (!product) return (
    <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-xl mx-auto space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Product not found</h2>
      <p className="text-slate-500 text-sm">The product page you are attempting to view does not exist or has been removed.</p>
      <Link to="/products" className="inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition">
        Back to shop catalog
      </Link>
    </div>
  );

  const discountedPrice = product.discount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : product.price;

  return (
    <div className="space-y-12 pb-16 animate-fade-in-up">
      {/* Product Detail Grid */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm grid grid-cols-1 gap-10 md:grid-cols-2">
        
        {/* Images Left Column */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 relative aspect-square shadow-sm flex items-center justify-center">
            <img
              src={activeImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {product.discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3.5 py-1 text-xs font-bold text-white shadow">
                {product.discount}% Off
              </span>
            )}
          </div>
          
          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {product.images.map((img) => (
                <button
                  key={img.publicId || img.url}
                  onClick={() => setActiveImage(img.url)}
                  className={`h-16 w-16 rounded-xl overflow-hidden border-2 bg-slate-50 focus:outline-none transition ${
                    activeImage === img.url ? 'border-yellow-500 shadow-sm' : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img src={img.url} alt="thumbnail preview" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configurations Right Column */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              <span>{product.brand || 'Generic'}</span>
              <span>{product.category}</span>
            </div>
            
            <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{product.title}</h1>
            
            {/* Ratings stars review summaries */}
            <div className="flex items-center gap-2">
              <div className="flex text-yellow-400 text-sm">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>{i < Math.round(product.rating || 0) ? '★' : '☆'}</span>
                ))}
              </div>
              <span className="text-xs text-slate-600 font-semibold">{product.rating || '0.0'} Out of 5.0</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-medium">{product.reviews?.length || 0} reviews</span>
            </div>

            {/* Price section */}
            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-3xl font-extrabold text-slate-900">${discountedPrice}</span>
              {product.discount > 0 && (
                <span className="text-base text-slate-400 line-through font-semibold">${product.price}</span>
              )}
            </div>

            {/* Description details */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About the Product</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed font-normal">{product.description}</p>
            </div>
          </div>

          <div className="space-y-6 border-t border-slate-100 pt-6">
            {/* Sizes picker */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <span>Select Size</span>
                  <span className="text-slate-600 normal-case">Selected: {selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`h-10 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center ${
                        selectedSize === size
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors picker */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <span>Select Color</span>
                  <span className="text-slate-600 normal-case">Selected: {selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                          isSelected 
                            ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-sm' 
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantities selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity</span>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-8 w-8 rounded-lg hover:bg-white text-slate-700 font-bold transition flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-slate-800">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="h-8 w-8 rounded-lg hover:bg-white text-slate-700 font-bold transition flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-slate-500">
                  {product.stock > 0 ? `${product.stock} units available` : 'Temporarily Out of Stock'}
                </span>
              </div>
            </div>

            {/* Add buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
                className="flex-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-slate-950/10 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                <span>{adding ? 'Adding to Cart...' : 'Add to Shopping Cart'}</span>
              </button>
              
              <button
                onClick={handleWishlist}
                disabled={addingWishlist}
                className="rounded-full border border-slate-200 bg-white px-5 py-3 text-slate-700 hover:bg-slate-50 hover:text-red-500 transition flex items-center justify-center shadow-sm"
                title="Add to Wishlist"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4.5 h-4.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews Panel */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">Customer Reviews</h3>
        
        {product.reviews && product.reviews.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {product.reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-100 p-5 space-y-3 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm">
                      {(r.userName || r.user || 'A')?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-800">{r.userName || r.user}</div>
                      <div className="text-[10px] text-slate-400 font-medium">Verified Purchase</div>
                    </div>
                  </div>
                  <div className="flex items-center bg-white px-2.5 py-1 rounded-full border border-slate-200 text-yellow-400 text-xs font-bold gap-1 shadow-sm">
                    <span>{r.rating}</span>
                    <span>★</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 space-y-1">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-slate-300 mx-auto">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
            </svg>
            <p className="text-xs font-semibold text-slate-600">No ratings yet</p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">Be the first to review this product once you have completed your purchase.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetailPage;
