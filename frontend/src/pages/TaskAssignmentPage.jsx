import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../services/dateUtils';
import { getAllTasks, updateTask } from '../services/taskService';
import { getMembers } from '../services/userService';

export const TaskAssignmentPage = () => {
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reassigningId, setReassigningId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [membersRes, tasksRes] = await Promise.all([getMembers(), getAllTasks()]);
      setMembers(membersRes.members || []);
      setTasks(tasksRes.tasks || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load task assignments.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleReassign = async (taskId, newMemberId) => {
    if (!newMemberId) return;
    setReassigningId(taskId);
    setError('');
    setSuccess('');

    try {
      await updateTask(taskId, { assignedTo: newMemberId });
      setSuccess('Task reassigned successfully.');
      await loadAssignments();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to reassign task.'));
    } finally {
      setReassigningId(null);
    }
  };

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Team Allocation</p>
          <h1>Task Assignments & Member Roster</h1>
          <p className="page-subtitle">
            Inspect registered team members, monitor workload balance, and delegate or reassign tasks.
          </p>
        </div>
        <Link to="/manager/create-task" className="btn btn-primary">
          + Assign New Task
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <p>Loading members and assignments...</p>
        </div>
      ) : (
        <>
          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Registered Members ({members.length})</h2>
                <p>Current task distribution across team members</p>
              </div>
            </div>

            {members.length === 0 ? (
              <div className="empty-state">
                <p>No team members have registered yet.</p>
              </div>
            ) : (
              <div className="member-card-grid">
                {members.map((member) => (
                  <div key={member._id} className="member-card">
                    <div className="member-card__top">
                      <div className="member-avatar member-avatar--lg">
                        {member.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3>{member.name}</h3>
                        <p className="text-muted">{member.email}</p>
                        <small className="text-muted">
                          Joined {formatDate(member.createdAt)}
                        </small>
                      </div>
                    </div>

                    <div className="member-card__stats">
                      <div>
                        <strong>{member.taskStats?.totalTasks || 0}</strong>
                        <span>Total</span>
                      </div>
                      <div>
                        <strong>{member.taskStats?.pendingTasks || 0}</strong>
                        <span>Pending</span>
                      </div>
                      <div>
                        <strong>{member.taskStats?.inProgressTasks || 0}</strong>
                        <span>In Progress</span>
                      </div>
                      <div>
                        <strong>{member.taskStats?.completedTasks || 0}</strong>
                        <span>Done</span>
                      </div>
                    </div>

                    <Link
                      to={`/manager/create-task?memberId=${member._id}`}
                      className="btn btn-outline btn-sm btn-block"
                    >
                      Assign Task to {member.name.split(' ')[0]}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel__header">
              <div>
                <h2>Task Assignment Matrix ({tasks.length})</h2>
                <p>Change the assigned member for any existing task</p>
              </div>
            </div>

            {tasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks available to assign.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Schedule</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Current Assignee</th>
                      <th>Reassign Member</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => (
                      <tr key={task._id}>
                        <td>
                          <div className="cell-title">{task.title}</div>
                        </td>
                        <td>
                          <small>
                            {formatDate(task.startDate)} → {formatDate(task.deadline)}
                          </small>
                        </td>
                        <td>
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td>
                          <StatusBadge status={task.status} />
                        </td>
                        <td>
                          <strong>{task.assignedTo?.name || 'Unassigned'}</strong>
                        </td>
                        <td>
                          <select
                            className="form-control form-control--sm"
                            aria-label={`Assign member for ${task.title}`}
                            value={task.assignedTo?._id || ''}
                            disabled={reassigningId === task._id}
                            onChange={(e) => handleReassign(task._id, e.target.value)}
                          >
                            {members.map((m) => (
                              <option key={m._id} value={m._id}>
                                {m.name}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
