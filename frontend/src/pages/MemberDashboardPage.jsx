import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { StatCard } from '../components/StatCard';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import { formatDate, getDeadlineMeta } from '../services/dateUtils';
import { getMyTasks, updateTaskStatus } from '../services/taskService';

export const MemberDashboardPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);

  const loadMemberDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyTasks();
      setTasks(data.tasks || []);
      setSummary(data.summary || { total: 0, pending: 0, inProgress: 0, completed: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemberDashboard();
  }, [loadMemberDashboard]);

  const handleStatusChange = async (taskId, nextStatus) => {
    setUpdatingId(taskId);
    setError('');
    setSuccess('');
    try {
      const res = await updateTaskStatus(taskId, nextStatus);
      setSuccess(`Task status updated to "${nextStatus}".`);
      if (selectedTask?._id === taskId) {
        setSelectedTask(res.task);
      }
      await loadMemberDashboard();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  // Upcoming deadlines: active (non-completed) tasks sorted soonest first
  const upcomingDeadlines = tasks.filter((t) => t.status !== 'Completed').slice(0, 6);

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Member Workspace</p>
          <h1>Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Track your assigned tasks, monitor upcoming deadlines, and update progress.
          </p>
        </div>
        <Link to="/member/tasks" className="btn btn-primary">
          View All My Tasks
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading your tasks...</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Assigned Tasks"
              value={summary.total}
              hint="Assigned to you"
              accent="indigo"
            />
            <StatCard
              label="Pending"
              value={summary.pending}
              hint="Not yet started"
              accent="amber"
            />
            <StatCard
              label="In Progress"
              value={summary.inProgress}
              hint="Active work"
              accent="blue"
            />
            <StatCard
              label="Completed"
              value={summary.completed}
              hint="Done & delivered"
              accent="emerald"
            />
          </div>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Upcoming Deadlines</h2>
                <p>Open tasks ordered by nearest deadline</p>
              </div>
              <Link to="/member/tasks" className="link-action">
                Manage all assigned tasks →
              </Link>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="empty-state">
                <p>
                  {tasks.length === 0
                    ? 'You have no assigned tasks yet.'
                    : 'Great job! All your assigned tasks are completed.'}
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Start Date</th>
                      <th>Deadline</th>
                      <th>Urgency</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Quick Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingDeadlines.map((task) => {
                      const meta = getDeadlineMeta(task.deadline, task.status);
                      return (
                        <tr key={task._id}>
                          <td>
                            <button
                              type="button"
                              className="link-button cell-title"
                              onClick={() => setSelectedTask(task)}
                            >
                              {task.title}
                            </button>
                            <small className="text-muted">
                              Assigned by {task.createdBy?.name || 'Manager'}
                            </small>
                          </td>
                          <td>{formatDate(task.startDate)}</td>
                          <td>{formatDate(task.deadline)}</td>
                          <td>
                            <span className={`deadline-pill deadline-pill--${meta.tone}`}>
                              {meta.label}
                            </span>
                          </td>
                          <td>
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td>
                            <StatusBadge status={task.status} />
                          </td>
                          <td>
                            <select
                              className="form-control form-control--sm"
                              aria-label={`Update status for ${task.title}`}
                              value={task.status}
                              disabled={updatingId === task._id}
                              onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        updatingStatus={Boolean(updatingId)}
      />
    </div>
  );
};
