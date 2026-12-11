import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { RoleBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../services/dateUtils';
import { getProfile } from '../services/userService';

export const ProfilePage = () => {
  const { user, logout, isManager } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data.user);
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load profile from server.'));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="container page-container page-container--narrow">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Account Settings</p>
          <h1>User Profile</h1>
          <p className="page-subtitle">
            Verified account details retrieved from MongoDB via JWT authentication.
          </p>
        </div>
        <Link
          to={isManager ? '/manager/dashboard' : '/member/dashboard'}
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading profile...</p>
        </div>
      ) : (
        <div className="panel profile-card">
          <div className="profile-card__header">
            <div className="member-avatar member-avatar--xl">
              {profile?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2>{profile?.name}</h2>
              <p className="text-muted">{profile?.email}</p>
              <RoleBadge role={profile?.role} />
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">User ID</span>
              <code className="detail-item__code">{profile?._id}</code>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Role Permissions</span>
              <strong className="detail-item__value">
                {profile?.role === 'MANAGER'
                  ? 'Full Task & Assignment Management'
                  : 'View Assigned Tasks & Update Progress'}
              </strong>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Registered Email</span>
              <strong className="detail-item__value">{profile?.email}</strong>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Member Since</span>
              <strong className="detail-item__value">
                {formatDate(profile?.createdAt)}
              </strong>
            </div>
          </div>

          <div className="profile-card__actions">
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              Sign Out / Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
