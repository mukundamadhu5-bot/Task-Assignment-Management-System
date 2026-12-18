import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { title: '', description: '', seatLimit: 10, startDate: '' };

export default function TrainerDashboard() {
  const [form, setForm] = useState(empty);
  const [trainings, setTrainings] = useState([]);
  const [overview, setOverview] = useState([]);
  const [selected, setSelected] = useState(null); // { training, enrollments }
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const [t, o] = await Promise.all([api('/trainings?mine=true'), api('/enrollments/overview')]);
      setTrainings(t);
      setOverview(o);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await api('/trainings', { method: 'POST', body: { ...form, seatLimit: Number(form.seatLimit) } });
      setMsg({ type: 'success', text: 'Training created' });
      setForm(empty);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this training and all its enrollments?')) return;
    try {
      await api(`/trainings/${id}`, { method: 'DELETE' });
      setSelected(null);
      setMsg({ type: 'success', text: 'Training deleted' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const changeSeats = async (t) => {
    const v = window.prompt('New seat limit', t.seatLimit);
    if (!v) return;
    try {
      await api(`/trainings/${t._id}`, { method: 'PUT', body: { seatLimit: Number(v) } });
      setMsg({ type: 'success', text: 'Seat limit updated' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const view = async (id) => {
    try {
      setSelected(await api(`/trainings/${id}/enrollments`));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <>
      <h2>Trainer Dashboard</h2>
      {msg.text && <p className={msg.type}>{msg.text}</p>}

      <form className="card" onSubmit={create}>
        <h3>Create Training</h3>
        <input placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="number" min="1" placeholder="Seat limit" required value={form.seatLimit} onChange={(e) => setForm({ ...form, seatLimit: e.target.value })} />
        <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        <button type="submit">Create</button>
      </form>

      <div className="card">
        <h3>My Trainings</h3>
        <table>
          <thead><tr><th>Title</th><th>Seats (taken / total)</th><th>Actions</th></tr></thead>
          <tbody>
            {trainings.map((t) => (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td>{t.enrolledCount} / {t.seatLimit} {t.isFull && <span className="error">FULL</span>}</td>
                <td>
                  <button onClick={() => view(t._id)}>View Enrolled</button>{' '}
                  <button className="secondary" onClick={() => changeSeats(t)}>Edit Seats</button>{' '}
                  <button className="danger" onClick={() => remove(t._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {!trainings.length && <tr><td colSpan="3">You have not created any trainings.</td></tr>}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="card">
          <h3>Enrolled in: {selected.training.title} ({selected.training.enrolledCount}/{selected.training.seatLimit})</h3>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Enrolled on</th></tr></thead>
            <tbody>
              {selected.enrollments.map((e) => (
                <tr key={e._id}>
                  <td>{e.employee?.name}</td><td>{e.employee?.email}</td>
                  <td>{e.status}</td><td>{new Date(e.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {!selected.enrollments.length && <tr><td colSpan="4">No employees enrolled yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h3>Enrollment Overview (all my trainings)</h3>
        <table>
          <thead><tr><th>Training</th><th>Employee</th><th>Email</th><th>Status</th></tr></thead>
          <tbody>
            {overview.map((e) => (
              <tr key={e._id}>
                <td>{e.training?.title}</td><td>{e.employee?.name}</td><td>{e.employee?.email}</td><td>{e.status}</td>
              </tr>
            ))}
            {!overview.length && <tr><td colSpan="4">No enrollments yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
