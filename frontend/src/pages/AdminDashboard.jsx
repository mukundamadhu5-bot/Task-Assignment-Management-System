import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';

const empty = { title: '', description: '', expiryDate: '' };

// converts an ISO date to the value format of <input type="datetime-local">
const toLocalInput = (iso) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      setItems(await api('/announcements', { token }));
    } catch (err) {
      if (err.status === 401) logout();
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const body = { ...form, expiryDate: new Date(form.expiryDate).toISOString() };
      if (editingId) {
        await api(`/announcements/${editingId}`, { method: 'PUT', body, token });
        setMessage('Announcement updated');
      } else {
        await api('/announcements', { method: 'POST', body, token });
        setMessage('Announcement created');
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (a) => {
    setEditingId(a._id);
    setForm({ title: a.title, description: a.description, expiryDate: toLocalInput(a.expiryDate) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggle = async (id) => {
    try {
      await api(`/announcements/${id}/visibility`, { method: 'PATCH', token });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api(`/announcements/${id}`, { method: 'DELETE', token });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <h2>{editingId ? 'Edit announcement' : 'Create announcement'}</h2>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <form className="card" onSubmit={submit}>
          <label>Title</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <label>Description</label>
          <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label>Expiry date and time</label>
          <input type="datetime-local" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          <div>
            <button>{editingId ? 'Save changes' : 'Publish announcement'}</button>{' '}
            {editingId && (
              <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <h2>All announcements</h2>
        {items.length === 0 && <p>No announcements yet. Create the first one above.</p>}
        {items.map((a) => (
          <div className="card" key={a._id}>
            <h3>
              {a.title} <span className={`badge ${a.status}`}>{a.status}</span>
            </h3>
            <p>{a.description}</p>
            <small>Expires: {new Date(a.expiryDate).toLocaleString()}</small>
            <div className="actions">
              <button className="secondary" onClick={() => startEdit(a)}>Edit</button>
              <button className="secondary" onClick={() => toggle(a._id)}>{a.isVisible ? 'Hide' : 'Show'}</button>
              <button className="danger" onClick={() => remove(a._id)}>Delete</button>
            </div>
          </div>
        ))}
      </main>
    </>
  );
}
