import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import { fetchProfile } from '../services/userService';
import { useDispatch } from 'react-redux';
import { authSuccess } from '../redux/slices/authSlice';

function BecomeSellerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    businessName: '',
    taxId: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    accountName: '',
    accountNumber: '',
    bankName: '',
    routingNumber: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        businessName: formData.businessName,
        taxId: formData.taxId,
        businessAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          country: formData.country,
        },
        bankDetails: {
          accountName: formData.accountName,
          accountNumber: formData.accountNumber,
          bankName: formData.bankName,
          routingNumber: formData.routingNumber,
        }
      };

      await api.post('/users/become-seller', payload);
      
      // Fetch updated profile
      const profileRes = await fetchProfile();
      const updatedUser = profileRes.data.data;
      
      // Update redux state
      const token = localStorage.getItem('authToken');
      dispatch(authSuccess({ user: updatedUser, token }));

      alert('KYC Submitted and Approved! You are now a seller.');
      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit KYC.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role === 'seller') {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">You are already a Seller!</h2>
          <button onClick={() => navigate('/seller/dashboard')} className="text-blue-600 font-bold hover:underline">
            Go to Seller Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-fade-in-up">
      <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Become a Seller</h1>
          <p className="text-sm text-slate-500 mt-2">Complete your KYC verification to start selling your products.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-xs font-bold border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Business Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Business Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Business Name</label>
                <input type="text" name="businessName" value={formData.businessName} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Tax ID / PAN</label>
                <input type="text" name="taxId" value={formData.taxId} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Business Address</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Street</label>
                <input type="text" name="street" value={formData.street} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">State</label>
                <input type="text" name="state" value={formData.state} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Postal Code</label>
                <input type="text" name="postalCode" value={formData.postalCode} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Country</label>
                <input type="text" name="country" value={formData.country} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Bank Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Account Name</label>
                <input type="text" name="accountName" value={formData.accountName} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Bank Name</label>
                <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Account Number</label>
                <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase">Routing / IFSC Code</label>
                <input type="text" name="routingNumber" value={formData.routingNumber} onChange={handleChange} required className="w-full mt-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-slate-900 text-white font-bold py-3 hover:bg-slate-800 transition disabled:bg-slate-300"
          >
            {loading ? 'Submitting KYC...' : 'Submit Verification'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BecomeSellerPage;
