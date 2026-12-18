import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export default function EmployeeDashboard() {
  const [trainings, setTrainings] = useState([]);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const [t, m] = await Promise.all([api('/trainings'), api('/enrollments/my')]);
      setTrainings(t);
      setMine(m);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const enroll = async (trainingId) => {
    try {
      const r = await api('/enrollments', { method: 'POST', body: { trainingId } });
      setMsg({ type: 'success', text: r.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    load(); // always re-sync with the real database state
  };

  const cancel = async (id) => {
    try {
      const r = await api(`/enrollments/${id}`, { method: 'DELETE' });
      setMsg({ type: 'success', text: r.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    load();
  };

  return (
    <>
      <h2>Employee Dashboard</h2>
      {msg.text && <p className={msg.type}>{msg.text}</p>}

      <div className="card">
        <h3>Available Trainings</h3>
        <table>
          <thead>
            <tr><th>Title</th><th>Trainer</th><th>Start</th><th>Seats (taken / total)</th><th>Available</th><th></th></tr>
          </thead>
          <tbody>
            {trainings.map((t) => (
              <tr key={t._id}>
                <td>{t.title}<br /><small>{t.description}</small></td>
                <td>{t.trainer?.name}</td>
                <td>{t.startDate ? new Date(t.startDate).toLocaleDateString() : '-'}</td>
                <td>{t.enrolledCount} / {t.seatLimit}</td>
                <td>{t.isFull ? <span className="error">FULL</span> : t.availableSeats}</td>
                <td>
                  {t.isEnrolled ? (
                    <span className="success">Enrolled</span>
                  ) : (
                    <button onClick={() => enroll(t._id)}>Enroll</button>
                  )}
                </td>
              </tr>
            ))}
            {!trainings.length && <tr><td colSpan="6">No trainings available yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>My Enrollments</h3>
        <table>
          <thead><tr><th>Training</th><th>Status</th><th>Enrolled on</th><th></th></tr></thead>
          <tbody>
            {mine.map((e) => (
              <tr key={e._id}>
                <td>{e.training.title}</td>
                <td><span className="badge">{e.status}</span></td>
                <td>{new Date(e.createdAt).toLocaleString()}</td>
                <td><button className="secondary" onClick={() => cancel(e._id)}>Cancel</button></td>
              </tr>
            ))}
            {!mine.length && <tr><td colSpan="4">You have not enrolled in any training.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
