import { useCallback, useEffect, useState } from 'react';
import { AlertBanner } from '../components/AlertBanner';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { extractErrorMessage } from '../services/api';
import { formatDate, getDeadlineMeta } from '../services/dateUtils';
import { getMyTasks, updateTaskStatus } from '../services/taskService';

export const MyTasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyTasks(filters);
      setTasks(data.tasks || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch your assigned tasks.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setUpdatingId(taskId);
    setError('');
    setSuccess('');
    try {
      const res = await updateTaskStatus(taskId, nextStatus);
      setSuccess(`Updated task status to "${nextStatus}".`);
      if (selectedTask?._id === taskId) {
        setSelectedTask(res.task);
      }
      await loadTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Assigned Deliverables</p>
          <h1>My Assigned Tasks</h1>
          <p className="page-subtitle">
            View task details, start dates, deadlines, and update your progress status.
          </p>
        </div>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="panel filter-panel">
        <div className="filter-grid filter-grid--member">
          <input
            type="text"
            name="search"
            className="form-control"
            placeholder="Search your tasks..."
            value={filters.search}
            onChange={handleFilterChange}
          />
          <select
            name="status"
            className="form-control"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <select
            name="priority"
            className="form-control"
            value={filters.priority}
            onChange={handleFilterChange}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setFilters({ search: '', status: '', priority: '' })}
          >
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading assigned tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="panel empty-state">
          <p>No assigned tasks found matching your filters.</p>
        </div>
      ) : (
        <div className="task-card-grid">
          {tasks.map((task) => {
            const meta = getDeadlineMeta(task.deadline, task.status);
            return (
              <article key={task._id} className="task-card">
                <div className="task-card__top">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>

                <h3 className="task-card__title">{task.title}</h3>
                <p className="task-card__desc">{task.description}</p>

                <div className="task-card__dates">
                  <div>
                    <span>Start Date</span>
                    <strong>{formatDate(task.startDate)}</strong>
                  </div>
                  <div>
                    <span>Deadline</span>
                    <strong>{formatDate(task.deadline)}</strong>
                  </div>
                </div>

                <div className="task-card__meta">
                  <span className={`deadline-pill deadline-pill--${meta.tone}`}>
                    {meta.label}
                  </span>
                  <small className="text-muted">
                    By {task.createdBy?.name || 'Manager'}
                  </small>
                </div>

                <div className="task-card__footer">
                  <select
                    className="form-control form-control--sm"
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    disabled={updatingId === task._id}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedTask(task)}
                  >
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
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
