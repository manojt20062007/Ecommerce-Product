import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authSuccess } from './redux/slices/authSlice';
import { fetchUserProfile } from './services/authService';
import { fetchCartAsync } from './redux/slices/cartSlice';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import ProductListPage from './pages/ProductListPage';
import AdminDashboard from './pages/AdminDashboard';
import SellerDashboard from './pages/SellerDashboard';
import DashboardPage from './pages/DashboardPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import NotFoundPage from './pages/NotFoundPage';
import ChatWidget from './components/ChatWidget';
import BecomeSellerPage from './pages/BecomeSellerPage';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const res = await fetchUserProfile();
          const user = res.data.data || res.data;
          dispatch(authSuccess({ user, token }));
          dispatch(fetchCartAsync());
        } catch (err) {
          console.error('Session restoration failed:', err);
          localStorage.removeItem('authToken');
        }
      }
    };
    restoreSession();
  }, [dispatch]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/login" element={<Layout><LoginPage /></Layout>} />
      <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Layout><CheckoutPage /></Layout>
          </ProtectedRoute>
        }
      />
      <Route path="/products" element={<Layout><ProductListPage /></Layout>} />
      <Route path="/products/:id" element={<Layout><ProductDetailPage /></Layout>} />
      <Route path="/cart" element={<Layout><CartPage /></Layout>} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout><DashboardPage /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/become-seller"
        element={
          <ProtectedRoute>
            <Layout><BecomeSellerPage /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/order-success/:id"
        element={
          <ProtectedRoute>
            <Layout><OrderSuccessPage /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <Layout><AdminDashboard /></Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute>
            <Layout><SellerDashboard /></Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
      </Routes>
      <ChatWidget />
    </>
  );
}

export default App;
