import { CheckSquare, LogOut, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/login'); };
  return (
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-icon"><CheckSquare size={21} /></span><span>Task<span className="brand-light">Flow</span><small>Assignment workspace</small></span></Link>
      <div className="topbar-right">
        {user ? <><span className="user-chip"><UserRound size={16} /> {user.name || user.email || 'User'} <b>{user.role}</b></span><button className="btn btn-ghost btn-small" onClick={signOut}><LogOut size={16}/> Sign out</button></> : <Link className="btn btn-primary btn-small" to="/login">Sign in</Link>}
      </div>
    </header>
  );
}
