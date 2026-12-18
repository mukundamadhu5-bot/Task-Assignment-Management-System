import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, ClipboardList, RefreshCw } from 'lucide-react';
import { taskApi } from '../api.js';
import StatCard from '../components/StatCard.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function MemberDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await taskApi.list(); setTasks(Array.isArray(result) ? result : result.tasks || result.data || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const stats = useMemo(() => ({ total: tasks.length, active: tasks.filter(t => String(t.status).toUpperCase() === 'IN_PROGRESS').length, complete: tasks.filter(t => ['COMPLETED', 'DONE'].includes(String(t.status).toUpperCase())).length }), [tasks]);
  const updateStatus = async (id, status) => {
    setError(''); setNotice('');
    try { await taskApi.updateStatus(id, status); setNotice('Task progress updated.'); await load(); }
    catch (err) { setError(err.message); }
  };
  return <div className="dashboard"><div className="page-heading"><div><span className="eyebrow dark">MEMBER WORKSPACE</span><h1>Welcome, {user?.name?.split(' ')[0] || 'Team member'}.</h1><p>Here are the tasks assigned to you. Keep your progress up to date.</p></div><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh</button></div><div className="stats-grid member-stats"><StatCard label="Assigned to me" value={stats.total} note="Your total tasks" icon={ClipboardList}/><StatCard label="In progress" value={stats.active} note="Currently underway" icon={Activity} tone="orange"/><StatCard label="Completed" value={stats.complete} note="Finished assignments" icon={CheckCircle2} tone="green"/></div>{error && <div className="alert error"><AlertCircle size={17}/>{error}</div>}{notice && <div className="alert success"><CheckCircle2 size={17}/>{notice}</div>}<section className="panel"><div className="section-title"><div><span className="eyebrow dark">MY WORK</span><h2>Assigned tasks</h2><p>Update the status as you make progress.</p></div><span className="count-badge">{tasks.length} tasks</span></div>{loading ? <div className="loading-state">Loading your tasks…</div> : <TaskTable tasks={tasks} onStatusChange={updateStatus}/>}</section></div>;
}
