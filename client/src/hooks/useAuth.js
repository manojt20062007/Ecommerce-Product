import { useSelector, useDispatch } from 'react-redux';
import { logout as logoutAction } from '../redux/slices/authSlice';

function useAuth() {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector((state) => state.auth);

  const logout = () => {
    localStorage.removeItem('authToken');
    dispatch(logoutAction());
  };

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!token,
    logout
  };
}

export default useAuth;
