import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { extractErrorMessage } from '../services/api';
import { isDeadlineBeforeStart } from '../services/dateUtils';
import { createTask } from '../services/taskService';
import { getMembers } from '../services/userService';

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

export const CreateTaskPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedMember = searchParams.get('memberId') || '';

  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: '',
    deadline: '',
    assignedTo: preselectedMember,
    priority: 'Medium',
    status: 'Pending',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const data = await getMembers();
        setMembers(data.members || []);
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load registered members.'));
      } finally {
        setLoadingMembers(false);
      }
    };
    fetchMembers();
  }, []);

  const dateInvalid = isDeadlineBeforeStart(form.startDate, form.deadline);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (dateInvalid) {
      setError('Task deadline cannot be earlier than the start date.');
      return;
    }

    setSubmitting(true);
    try {
      await createTask({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      setSuccess('Task created and assigned successfully!');
      setTimeout(() => {
        navigate('/manager/tasks');
      }, 900);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-container page-container--narrow">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Task Management</p>
          <h1>Create & Assign Task</h1>
          <p className="page-subtitle">
            Define task scope, timeline, priority, and assign it to a registered team member.
          </p>
        </div>
        <Link to="/manager/tasks" className="btn btn-outline">
          View All Tasks
        </Link>
      </div>

      <div className="panel">
        <AlertBanner type="error" message={error} onClose={() => setError('')} />
        <AlertBanner type="success" message={success} />

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="task-title" className="form-label">
              Task Title *
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              className="form-control"
              placeholder="e.g. Build User Authentication API"
              value={form.title}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-description" className="form-label">
              Task Description *
            </label>
            <textarea
              id="task-description"
              name="description"
              rows={4}
              className="form-control"
              placeholder="Provide clear acceptance criteria, deliverables, and notes..."
              value={form.description}
              onChange={handleChange}
              required
              minLength={5}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-startDate" className="form-label">
                Start Date *
              </label>
              <input
                id="task-startDate"
                name="startDate"
                type="date"
                className="form-control"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-deadline" className="form-label">
                Deadline *
              </label>
              <input
                id="task-deadline"
                name="deadline"
                type="date"
                className={`form-control ${dateInvalid ? 'is-invalid' : ''}`}
                value={form.deadline}
                onChange={handleChange}
                required
              />
              {dateInvalid ? (
                <small className="field-error">
                  Invalid date range: Deadline cannot be earlier than Start Date.
                </small>
              ) : (
                <small className="field-hint">
                  Deadline must be on or after the selected start date.
                </small>
              )}
            </div>
          </div>

          <div className="form-row form-row--three">
            <div className="form-group">
              <label htmlFor="task-assignedTo" className="form-label">
                Assign to Member *
              </label>
              <select
                id="task-assignedTo"
                name="assignedTo"
                className="form-control"
                value={form.assignedTo}
                onChange={handleChange}
                required
                disabled={loadingMembers}
              >
                <option value="">
                  {loadingMembers ? 'Loading members...' : 'Select a team member'}
                </option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
              {!loadingMembers && members.length === 0 && (
                <small className="field-error">
                  No registered members available. Ask a team member to register first.
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-priority" className="form-label">
                Priority
              </label>
              <select
                id="task-priority"
                name="priority"
                className="form-control"
                value={form.priority}
                onChange={handleChange}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status" className="form-label">
                Initial Status
              </label>
              <select
                id="task-status"
                name="status"
                className="form-control"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <Link to="/manager/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingMembers || members.length === 0}
            >
              {submitting ? 'Creating Task...' : 'Create & Assign Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
