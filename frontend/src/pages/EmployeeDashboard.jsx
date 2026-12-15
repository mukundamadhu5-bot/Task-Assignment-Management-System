import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';

export default function EmployeeDashboard() {
  const { token, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setItems(await api('/announcements/active', { token }));
      setError('');
    } catch (err) {
      if (err.status === 401) logout();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30000); // refresh so newly expired items disappear
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <Navbar />
      <main className="container">
        <h2>Active announcements</h2>
        {error && <p className="error">{error}</p>}
        {loading && <p>Loading...</p>}
        {!loading && items.length === 0 && <p>No active announcements right now.</p>}
        {items.map((a) => (
          <div className="card" key={a._id}>
            <h3>{a.title}</h3>
            <p>{a.description}</p>
            <small>Expires: {new Date(a.expiryDate).toLocaleString()}</small>
          </div>
        ))}
      </main>
    </>
  );
}
