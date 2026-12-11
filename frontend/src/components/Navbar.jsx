import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from './StatusBadge';

export const Navbar = () => {
  const { isAuthenticated, user, isManager, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  const navLinks = !isAuthenticated
    ? [
        { to: '/', label: 'Home' },
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ]
    : isManager
      ? [
          { to: '/manager/dashboard', label: 'Dashboard' },
          { to: '/manager/create-task', label: 'Create Task' },
          { to: '/manager/tasks', label: 'All Tasks' },
          { to: '/manager/assignments', label: 'Task Assignments' },
          { to: '/profile', label: 'Profile' },
        ]
      : [
          { to: '/member/dashboard', label: 'Dashboard' },
          { to: '/member/tasks', label: 'My Assigned Tasks' },
          { to: '/profile', label: 'Profile' },
        ];

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to={
            !isAuthenticated
              ? '/'
              : isManager
                ? '/manager/dashboard'
                : '/member/dashboard'
          }
          className="navbar__brand"
          onClick={closeMenu}
        >
          <span className="navbar__logo">TF</span>
          <span className="navbar__brand-text">
            <strong>TaskFlow</strong>
            <small>FSD-18 System</small>
          </span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__nav ${menuOpen ? 'is-open' : ''}`}>
          <div className="navbar__links">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {isAuthenticated && user && (
            <div className="navbar__user">
              <div className="navbar__user-info">
                <span className="navbar__user-name">{user.name}</span>
                <RoleBadge role={user.role} />
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
