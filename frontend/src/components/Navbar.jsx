import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="navbar">
      <strong>Internal Announcements</strong>
      <span>
        {user?.name} ({user?.role}){' '}
        <button
          className="secondary"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Log out
        </button>
      </span>
    </header>
  );
}
