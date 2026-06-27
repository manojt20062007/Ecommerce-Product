import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import useAuth from '../hooks/useAuth';
import { logout as logoutAction } from '../redux/slices/authSlice';
import { resetCart, fetchCartAsync } from '../redux/slices/cartSlice';
import api from '../services/api';

function Layout({ children }) {
  const { isAuthenticated, user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { cart } = useSelector((state) => state.cart);
  const cartItemsCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications').then(res => setNotifications(res.data.data)).catch(console.error);
    }
  }, [isAuthenticated]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id || id === 'all' ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  // Sync search inputs when query params change in URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get('search') || '');
    setCategory(params.get('category') || '');
  }, [location.search]);

  // Load cart on auth state changes
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCartAsync());
    } else {
      dispatch(resetCart());
    }
  }, [isAuthenticated, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (category) params.append('category', category);
    navigate(`/products?${params.toString()}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    dispatch(logoutAction());
    dispatch(resetCart());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Sticky Header with Glassmorphism */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          
          {/* Logo & Links */}
          <div className="flex items-center gap-6">
            <Link to="/" className="text-2xl font-extrabold tracking-tight text-slate-900 hover:opacity-90">
              Fashion<span className="text-yellow-500">Mart</span>
            </Link>
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <Link 
                to="/" 
                className={`transition-colors hover:text-slate-900 ${location.pathname === '/' ? 'text-slate-900 font-semibold' : 'text-slate-600'}`}
              >
                Home
              </Link>
              {user?.role !== 'admin' && (
                <Link 
                  to="/products" 
                  className={`transition-colors hover:text-slate-900 ${location.pathname === '/products' ? 'text-slate-900 font-semibold' : 'text-slate-600'}`}
                >
                  Shop All
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link 
                  to="/admin/dashboard" 
                  className={`transition-colors text-rose-600 hover:text-rose-700 font-semibold`}
                >
                  Admin Panel
                </Link>
              )}
              {user?.role === 'seller' ? (
                <Link 
                  to="/seller/dashboard" 
                  className={`transition-colors text-blue-600 hover:text-blue-700 font-semibold`}
                >
                  Seller Dashboard
                </Link>
              ) : (
                isAuthenticated && user?.role !== 'admin' && (
                  <Link 
                    to="/become-seller" 
                    className={`transition-colors text-blue-600 hover:text-blue-700 font-semibold`}
                  >
                    Sell on FashionMart
                  </Link>
                )
              )}
            </nav>
          </div>

          {/* Search Box */}
          {user?.role !== 'admin' && (
            <form onSubmit={handleSearch} className="flex flex-1 max-w-lg items-center bg-slate-100 rounded-full border border-transparent focus-within:border-slate-300 focus-within:bg-white transition-all px-3 py-1.5 gap-2">
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                className="bg-transparent border-0 text-slate-600 text-xs font-semibold px-2 py-1 outline-none cursor-pointer border-r border-slate-200 hidden md:block"
              >
                <option value="">All Categories</option>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Jackets">Jackets</option>
                <option value="Bottoms">Bottoms</option>
              </select>
              <input
                type="search"
                placeholder="Search trending styles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 px-2"
              />
              <button type="submit" className="rounded-full bg-slate-900 p-1.5 text-white hover:bg-slate-800 transition">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.602 10.602z" />
                </svg>
              </button>
            </form>
          )}

          {/* Actions & Profiles */}
          <div className="flex items-center gap-4">
            {/* Wishlist Link */}
            {isAuthenticated && user?.role !== 'admin' && (
              <Link to="/dashboard" className="text-slate-600 hover:text-slate-900 transition-colors hidden sm:block">
                <span className="text-sm font-medium">Wishlist</span>
              </Link>
            )}

            {/* Notification Bell */}
            {isAuthenticated && (
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative inline-flex items-center justify-center p-2 text-slate-700 hover:bg-slate-50 rounded-full transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <h3 className="font-bold text-slate-900 text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={() => handleMarkAsRead('all')} className="text-[10px] font-bold text-slate-500 hover:text-slate-900 transition">Mark all as read</button>
                      )}
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">No notifications yet.</div>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n._id} 
                            onClick={() => !n.read && handleMarkAsRead(n._id)}
                            className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition ${!n.read ? 'bg-slate-50/50' : ''}`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className={`text-xs font-bold ${!n.read ? 'text-slate-900' : 'text-slate-600'}`}>{n.title}</span>
                              {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1"></span>}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2">{n.message}</p>
                            <span className="text-[9px] text-slate-400 mt-2 block">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cart Link with Animated Badge */}
            {user?.role !== 'admin' && (
              <Link 
                to="/cart" 
                className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                {cartItemsCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-[10px] font-bold text-slate-950 ring-2 ring-white">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            )}

            {/* Authenticated State */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-85 transition">
                  <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold border border-slate-200 shadow-sm">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 hidden md:block max-w-[100px] truncate">{user?.name}</span>
                </Link>
                <button 
                  onClick={handleLogout} 
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="rounded-full bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-800 transition shadow-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 w-full mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in-up">
        {children}
      </main>

      {/* Footer Section */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-4">
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Fashion<span className="text-yellow-500">Mart</span>
              </span>
              <p className="text-sm text-slate-500 leading-relaxed">
                Curated designer collections, secure checkout, and lightning fast shipping worldwide. Upgrade your wardrobe with our premium essentials.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 uppercase tracking-wider text-xs">Shop Categories</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link to="/products?category=T-Shirts" className="text-slate-500 hover:text-slate-900 transition-colors">T-Shirts</Link></li>
                <li><Link to="/products?category=Jackets" className="text-slate-500 hover:text-slate-900 transition-colors">Jackets</Link></li>
                <li><Link to="/products?category=Bottoms" className="text-slate-500 hover:text-slate-900 transition-colors">Bottoms</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-slate-900 uppercase tracking-wider text-xs">Customer Support</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li className="hover:text-slate-900 transition-colors">help@fashionmart.com</li>
                <li className="hover:text-slate-900 transition-colors">+1 800 123 4567</li>
                <li><Link to="/faq" className="text-slate-500 hover:text-slate-900 transition-colors">Frequently Asked Questions</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-slate-900 uppercase tracking-wider text-xs">Newsletter</p>
              <p className="mt-3 text-xs text-slate-500">Subscribe to receive exclusive deals and new style launches.</p>
              <form className="mt-3 flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Enter email..." 
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs w-full focus:outline-none focus:border-slate-400"
                />
                <button className="rounded-full bg-slate-900 text-white px-4 py-1.5 text-xs font-semibold hover:bg-slate-800 transition">
                  Join
                </button>
              </form>
            </div>
          </div>
          <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-4">
            <p>&copy; {new Date().getFullYear()} FashionMart Inc. All rights reserved.</p>
            <div className="flex gap-4">
              <span className="hover:text-slate-600 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
