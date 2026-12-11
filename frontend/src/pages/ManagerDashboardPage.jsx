import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { StatCard } from '../components/StatCard';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../services/dateUtils';
import { getAllTasks } from '../services/taskService';
import { getMembers } from '../services/userService';

export const ManagerDashboardPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tasksData, membersData] = await Promise.all([
        getAllTasks(),
        getMembers(),
      ]);
      setTasks(tasksData.tasks || []);
      setSummary(
        tasksData.summary || { total: 0, pending: 0, inProgress: 0, completed: 0 }
      );
      setMembers(membersData.members || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load manager dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const recentTasks = tasks.slice(0, 6);

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Manager Workspace</p>
          <h1>Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Overview of all organizational tasks, completion progress, and registered team members.
          </p>
        </div>
        <div className="page-header__actions">
          <Link to="/manager/assignments" className="btn btn-outline">
            Manage Assignments
          </Link>
          <Link to="/manager/create-task" className="btn btn-primary">
            + Create New Task
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading dashboard metrics...</p>
        </div>
      ) : (
        <>
          <div className="stats-grid stats-grid--five">
            <StatCard
              label="Total Tasks"
              value={summary.total}
              hint="All created tasks"
              accent="indigo"
            />
            <StatCard
              label="Pending"
              value={summary.pending}
              hint="Awaiting start"
              accent="amber"
            />
            <StatCard
              label="In Progress"
              value={summary.inProgress}
              hint="Currently active"
              accent="blue"
            />
            <StatCard
              label="Completed"
              value={summary.completed}
              hint="Finished deliverables"
              accent="emerald"
            />
            <StatCard
              label="Registered Members"
              value={members.length}
              hint="Available for assignment"
              accent="slate"
            />
          </div>

          <div className="dashboard-grid">
            <section className="panel panel--wide">
              <div className="panel__header">
                <div>
                  <h2>Recent Task Assignments</h2>
                  <p>Latest tasks created and delegated to members</p>
                </div>
                <Link to="/manager/tasks" className="link-action">
                  View all tasks →
                </Link>
              </div>

              {recentTasks.length === 0 ? (
                <div className="empty-state">
                  <p>No tasks created yet.</p>
                  <Link to="/manager/create-task" className="btn btn-primary btn-sm">
                    Create Your First Task
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Task</th>
                        <th>Assigned Member</th>
                        <th>Start Date</th>
                        <th>Deadline</th>
                        <th>Priority</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTasks.map((task) => (
                        <tr
                          key={task._id}
                          className="table-row-clickable"
                          onClick={() => setSelectedTask(task)}
                        >
                          <td>
                            <div className="cell-title">{task.title}</div>
                          </td>
                          <td>
                            <div>{task.assignedTo?.name || 'Unassigned'}</div>
                            <small className="text-muted">{task.assignedTo?.email}</small>
                          </td>
                          <td>{formatDate(task.startDate)}</td>
                          <td>{formatDate(task.deadline)}</td>
                          <td>
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td>
                            <StatusBadge status={task.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel__header">
                <div>
                  <h2>Registered Members</h2>
                  <p>Team roster & task load</p>
                </div>
                <Link to="/manager/assignments" className="link-action">
                  Details →
                </Link>
              </div>

              {members.length === 0 ? (
                <div className="empty-state">
                  <p>No registered members found yet.</p>
                </div>
              ) : (
                <ul className="member-list">
                  {members.map((member) => (
                    <li key={member._id} className="member-list__item">
                      <div className="member-avatar">
                        {member.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="member-list__info">
                        <strong>{member.name}</strong>
                        <small>{member.email}</small>
                      </div>
                      <div className="member-list__count">
                        <span>{member.taskStats?.totalTasks || 0}</span>
                        <small>tasks</small>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
    </div>
  );
};
