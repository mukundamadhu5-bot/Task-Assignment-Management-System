import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!localStorage.getItem('token') || !user) return <Navigate to="/login" replace state={{ from: location }} />;
  const actualRole = String(user.role || '').toUpperCase();
  if (role && actualRole !== role) return <Navigate to={actualRole === 'MANAGER' ? '/manager' : '/member'} replace />;
  return children;
}
