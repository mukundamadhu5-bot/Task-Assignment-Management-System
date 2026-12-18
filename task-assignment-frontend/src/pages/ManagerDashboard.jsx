import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, ClipboardList, Plus, RefreshCw, Users } from 'lucide-react';
import { taskApi } from '../api.js';
import StatCard from '../components/StatCard.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initial = { title: '', description: '', assignedTo: '', startDate: '', deadline: '' };
export default function ManagerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [taskResult, memberResult] = await Promise.all([taskApi.list(), taskApi.members()]);
      setTasks(Array.isArray(taskResult) ? taskResult : taskResult.tasks || taskResult.data || []);
      setMembers(Array.isArray(memberResult) ? memberResult : memberResult.members || memberResult.users || memberResult.data || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const stats = useMemo(() => ({ total: tasks.length, pending: tasks.filter(t => !['COMPLETED', 'DONE'].includes(String(t.status).toUpperCase())).length, complete: tasks.filter(t => ['COMPLETED', 'DONE'].includes(String(t.status).toUpperCase())).length }), [tasks]);
  const submit = async (e) => {
    e.preventDefault(); setError(''); setNotice('');
    if (new Date(form.deadline) < new Date(form.startDate)) { setError('Deadline cannot be earlier than the task start/assignment date.'); return; }
    setSaving(true);
    try {
      await taskApi.create({ ...form, assignedTo: form.assignedTo, startDate: new Date(`${form.startDate}T00:00:00`).toISOString(), deadline: new Date(`${form.deadline}T23:59:59`).toISOString() });
      setForm(initial); setNotice('Task created and assigned successfully.'); await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };
  return <div className="dashboard"><div className="page-heading"><div><span className="eyebrow dark">MANAGER WORKSPACE</span><h1>Good work, {user?.name?.split(' ')[0] || 'Manager'}.</h1><p>Plan tasks, assign ownership, and keep delivery on track.</p></div><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh</button></div>
    <div className="stats-grid"><StatCard label="Total tasks" value={stats.total} note="Across your workspace" icon={ClipboardList}/><StatCard label="Open tasks" value={stats.pending} note="Pending or in progress" icon={Activity} tone="orange"/><StatCard label="Completed" value={stats.complete} note="Marked as complete" icon={CheckCircle2} tone="green"/><StatCard label="Team members" value={members.length} note="Available to assign" icon={Users} tone="purple"/></div>
    {error && <div className="alert error"><AlertCircle size={17}/>{error}</div>}{notice && <div className="alert success"><CheckCircle2 size={17}/>{notice}</div>}
    <section className="panel create-panel"><div className="panel-heading"><div><span className="eyebrow dark">NEW ASSIGNMENT</span><h2><Plus size={20}/> Create a task</h2><p>Set a clear owner, start date, and deadline.</p></div></div><form className="task-form" onSubmit={submit}><div className="form-grid"><div className="field span-2"><label>Task title</label><input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="e.g. Prepare project documentation" required maxLength={120}/></div><div className="field"><label>Assign to member</label><select value={form.assignedTo} onChange={e => setForm({...form, assignedTo:e.target.value})} required><option value="">Select a member</option>{members.map(m => <option key={m._id || m.id} value={m._id || m.id}>{m.name || m.email}</option>)}</select>{!members.length && <small className="field-help">No members loaded. Check that GET /api/users/members is available.</small>}</div><div className="field"><label>Start / assignment date</label><input type="date" value={form.startDate} onChange={e => setForm({...form, startDate:e.target.value})} required/></div><div className="field"><label>Deadline</label><input type="date" min={form.startDate || undefined} value={form.deadline} onChange={e => setForm({...form, deadline:e.target.value})} required/></div><div className="field span-2"><label>Description</label><textarea rows="3" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Add instructions, expected outcome, or useful context…"/></div></div><div className="form-actions"><span className="form-note">Deadline must be on or after the start date.</span><button className="btn btn-primary" disabled={saving || !members.length}>{saving ? 'Creating…' : 'Create and assign task'}</button></div></form></section>
    <section className="panel"><div className="section-title"><div><span className="eyebrow dark">TEAM OVERVIEW</span><h2>All tasks</h2><p>Review assignments and their current progress.</p></div><span className="count-badge">{tasks.length} tasks</span></div>{loading ? <div className="loading-state">Loading tasks…</div> : <TaskTable tasks={tasks} manager/>}</section>
  </div>;
}
