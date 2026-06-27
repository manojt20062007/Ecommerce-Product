import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authSuccess, authFailure } from '../redux/slices/authSlice';
import { loginUser } from '../services/authService';
import { fetchCartAsync } from '../redux/slices/cartSlice';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [mode, setMode] = useState('login'); // 'login', 'sendOtp', 'verifyOtp'
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginUser({ email, password });
      const { success, data } = response.data;

      if (success) {
        localStorage.setItem('authToken', data.token);
        dispatch(authSuccess({ user: data, token: data.token }));
        dispatch(fetchCartAsync()); // Load the cart items dynamically
        navigate('/');
      }
    } catch (err) {
      const message = err.message || 'Invalid email or password. Please try again.';
      setError(message);
      dispatch(authFailure(message));
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      // Assuming api.js is imported or we can fetch directly. But wait, we need to import api.
      // I'll add the api import at the top of the file.
      const api = (await import('../services/api')).default;
      const res = await api.post('/auth/send-otp', { email });
      setSuccessMsg(res.data.message);
      setMode('verifyOtp');
    } catch (err) {
      setError(err?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const api = (await import('../services/api')).default;
      const res = await api.post('/auth/verify-otp', { email, otp });
      // OTP valid, we get resetToken. Now we reset the password automatically in this flow or separate?
      // Wait, verify-otp returns resetToken.
      const { resetToken } = res.data.data;
      await api.post(`/auth/reset-password/${resetToken}`, { password: newPassword });
      
      setSuccessMsg('Password reset successfully! You can now log in.');
      setMode('login');
      setPassword('');
      setOtp('');
      setNewPassword('');
    } catch (err) {
      setError(err?.message || 'Failed to verify OTP or reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 animate-fade-in-up">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-sm space-y-6">
        
        {/* Banner Headers */}
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h1>
          <p className="text-xs text-slate-500">Sign in to check out your wishlist and process orders.</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 flex-shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">
            {successMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="name@domain.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <button 
                type="button" 
                onClick={() => { setMode('sendOtp'); setError(''); setSuccessMsg(''); }}
                className="text-[10px] font-bold text-slate-500 hover:text-slate-800 transition"
              >
                Forgot password? (Use OTP)
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-3 text-xs transition shadow-md shadow-slate-950/10 flex items-center justify-center gap-1.5"
          >
            <span>{loading ? 'Logging in...' : 'Sign In'}</span>
          </button>
        </form>
        )}

        {mode === 'sendOtp' && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@domain.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !email}
              className="w-full rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold py-3 text-xs transition"
            >
              {loading ? 'Sending...' : 'Send OTP to Email'}
            </button>
            <button type="button" onClick={() => setMode('login')} className="w-full text-xs font-bold text-slate-500">Back to Login</button>
          </form>
        )}

        {mode === 'verifyOtp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enter 6-Digit OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                maxLength={6}
                placeholder="123456"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400 tracking-widest text-center font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:outline-none focus:border-slate-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading || otp.length !== 6 || !newPassword}
              className="w-full rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold py-3 text-xs transition"
            >
              {loading ? 'Verifying & Resetting...' : 'Verify OTP & Reset Password'}
            </button>
            <button type="button" onClick={() => setMode('login')} className="w-full text-xs font-bold text-slate-500">Cancel</button>
          </form>
        )}

        {mode === 'login' && (
          <p className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            New to FashionMart?{' '}
            <Link to="/register" className="font-bold text-slate-900 hover:underline">
              Create an Account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
