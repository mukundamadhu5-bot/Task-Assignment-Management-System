import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// Role-based route guard (frontend RBAC)
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
