import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { EditTaskModal } from '../components/EditTaskModal';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { extractErrorMessage } from '../services/api';
import { formatDate, getDeadlineMeta } from '../services/dateUtils';
import { deleteTask, getAllTasks, updateTask } from '../services/taskService';
import { getMembers } from '../services/userService';

export const AllTasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    assignedTo: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewingTask, setViewingTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksRes, membersRes] = await Promise.all([
        getAllTasks(filters),
        getMembers(),
      ]);
      setTasks(tasksRes.tasks || []);
      setMembers(membersRes.members || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch tasks.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ search: '', status: '', priority: '', assignedTo: '' });
  };

  const handleSaveEdit = async (taskId, updatedPayload) => {
    await updateTask(taskId, updatedPayload);
    setSuccess('Task updated successfully.');
    await loadData();
  };

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setError('');
    setSuccess('');
    try {
      await deleteTask(task._id);
      setSuccess(`Deleted task "${task.title}".`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete task.'));
    }
  };

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Manager Oversight</p>
          <h1>All Tasks</h1>
          <p className="page-subtitle">
            Search, filter, update, reassign, or delete any task stored in MongoDB.
          </p>
        </div>
        <Link to="/manager/create-task" className="btn btn-primary">
          + Create Task
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="panel filter-panel">
        <div className="filter-grid">
          <input
            type="text"
            name="search"
            className="form-control"
            placeholder="Search by title or description..."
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
          <select
            name="assignedTo"
            className="form-control"
            value={filters.assignedTo}
            onChange={handleFilterChange}
          >
            <option value="">All Members</option>
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </div>

      <div className="panel">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <p>Loading tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks match your current filters.</p>
            <Link to="/manager/create-task" className="btn btn-primary btn-sm">
              Create Task
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Assigned To</th>
                  <th>Start Date</th>
                  <th>Deadline</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => {
                  const meta = getDeadlineMeta(task.deadline, task.status);
                  return (
                    <tr key={task._id}>
                      <td>
                        <div className="cell-title">{task.title}</div>
                        <small className="text-muted cell-desc">{task.description}</small>
                      </td>
                      <td>
                        <div>{task.assignedTo?.name || 'Unassigned'}</div>
                        <small className="text-muted">{task.assignedTo?.email}</small>
                      </td>
                      <td>{formatDate(task.startDate)}</td>
                      <td>
                        <div>{formatDate(task.deadline)}</div>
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
                      <td className="text-right">
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => setViewingTask(task)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-xs"
                            onClick={() => setEditingTask(task)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-xs"
                            onClick={() => handleDelete(task)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskDetailModal task={viewingTask} onClose={() => setViewingTask(null)} />
      <EditTaskModal
        task={editingTask}
        members={members}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveEdit}
      />
    </div>
  );
};
