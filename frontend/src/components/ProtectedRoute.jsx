import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath =
      user.role === 'MANAGER' ? '/manager/dashboard' : '/member/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

export const GuestOnlyRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (isAuthenticated && user) {
    const dashboardPath =
      user.role === 'MANAGER' ? '/manager/dashboard' : '/member/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  return <Outlet />;
};
