import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="nav">
      <strong>Training Enrollment System</strong>
      {user && (
        <span>
          {user.name} <span className="badge">{user.role}</span>{' '}
          <button
            className="secondary"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout
          </button>
        </span>
      )}
    </div>
  );
}
