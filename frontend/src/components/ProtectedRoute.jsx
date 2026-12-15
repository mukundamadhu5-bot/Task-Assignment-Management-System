import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// Frontend role-based access control
export default function ProtectedRoute({ role, children }) {
  const { token, user } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/employee'} replace />;
  }
  return children;
}
