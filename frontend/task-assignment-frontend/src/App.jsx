import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ManagerDashboard from './pages/ManagerDashboard.jsx';
import MemberDashboard from './pages/MemberDashboard.jsx';

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace/>;
  return <Navigate to={String(user.role).toUpperCase() === 'MANAGER' ? '/manager' : '/member'} replace/>;
}

export default function App() {
  return <><Navbar/><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/manager" element={<ProtectedRoute role="MANAGER"><ManagerDashboard/></ProtectedRoute>}/><Route path="/member" element={<ProtectedRoute role="MEMBER"><MemberDashboard/></ProtectedRoute>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes><footer className="footer">TaskFlow · Task Assignment Management System <span>FSD-18</span></footer></>;
}
