import { useEffect, useState } from 'react';
import { isDeadlineBeforeStart, toInputDate } from '../services/dateUtils';
import { AlertBanner } from './AlertBanner';

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

export const EditTaskModal = ({ task, members, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: '',
    deadline: '',
    assignedTo: '',
    priority: 'Medium',
    status: 'Pending',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        startDate: toInputDate(task.startDate),
        deadline: toInputDate(task.deadline),
        assignedTo: task.assignedTo?._id || task.assignedTo || '',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
      });
      setError('');
    }
  }, [task]);

  if (!task) return null;

  const dateInvalid = isDeadlineBeforeStart(form.startDate, form.deadline);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (dateInvalid) {
      setError('Task deadline cannot be earlier than the start date.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(task._id, form);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to update task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-card--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-task-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-card__header">
          <div>
            <p className="modal-card__eyebrow">Update Task</p>
            <h2 id="edit-task-title" className="modal-card__title">
              Edit Task & Assignment
            </h2>
          </div>
          <button
            type="button"
            className="modal-card__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-card__body form-stack">
          <AlertBanner type="error" message={error} onClose={() => setError('')} />

          <div className="form-group">
            <label htmlFor="edit-title" className="form-label">
              Task Title *
            </label>
            <input
              id="edit-title"
              name="title"
              type="text"
              className="form-control"
              value={form.title}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-description" className="form-label">
              Description *
            </label>
            <textarea
              id="edit-description"
              name="description"
              rows={3}
              className="form-control"
              value={form.description}
              onChange={handleChange}
              required
              minLength={5}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-startDate" className="form-label">
                Start Date *
              </label>
              <input
                id="edit-startDate"
                name="startDate"
                type="date"
                className="form-control"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-deadline" className="form-label">
                Deadline *
              </label>
              <input
                id="edit-deadline"
                name="deadline"
                type="date"
                className={`form-control ${dateInvalid ? 'is-invalid' : ''}`}
                value={form.deadline}
                onChange={handleChange}
                required
              />
              {dateInvalid && (
                <small className="field-error">
                  Deadline must be on or after the start date.
                </small>
              )}
            </div>
          </div>

          <div className="form-row form-row--three">
            <div className="form-group">
              <label htmlFor="edit-assignedTo" className="form-label">
                Assigned Member *
              </label>
              <select
                id="edit-assignedTo"
                name="assignedTo"
                className="form-control"
                value={form.assignedTo}
                onChange={handleChange}
                required
              >
                <option value="">Select member</option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="edit-priority" className="form-label">
                Priority
              </label>
              <select
                id="edit-priority"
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
              <label htmlFor="edit-status" className="form-label">
                Status
              </label>
              <select
                id="edit-status"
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

          <div className="modal-card__footer modal-card__footer--actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
