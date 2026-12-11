import { formatDate, getDeadlineMeta } from '../services/dateUtils';
import { PriorityBadge, StatusBadge } from './StatusBadge';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];

export const TaskDetailModal = ({
  task,
  onClose,
  onStatusChange,
  updatingStatus = false,
}) => {
  if (!task) return null;

  const deadlineMeta = getDeadlineMeta(task.deadline, task.status);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-card__header">
          <div>
            <p className="modal-card__eyebrow">Task Details</p>
            <h2 id="task-detail-title" className="modal-card__title">
              {task.title}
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

        <div className="modal-card__body">
          <div className="badge-row">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span className={`deadline-pill deadline-pill--${deadlineMeta.tone}`}>
              {deadlineMeta.label}
            </span>
          </div>

          <div className="detail-block">
            <h4>Description</h4>
            <p className="detail-description">{task.description}</p>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">Start Date</span>
              <strong className="detail-item__value">{formatDate(task.startDate)}</strong>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Deadline</span>
              <strong className="detail-item__value">{formatDate(task.deadline)}</strong>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Assigned Member</span>
              <strong className="detail-item__value">
                {task.assignedTo?.name || 'Unassigned'}
              </strong>
              <small className="text-muted">{task.assignedTo?.email || ''}</small>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Assigned By (Manager)</span>
              <strong className="detail-item__value">
                {task.createdBy?.name || 'Manager'}
              </strong>
              <small className="text-muted">{task.createdBy?.email || ''}</small>
            </div>
          </div>

          {onStatusChange && (
            <div className="detail-status-update">
              <label htmlFor="modal-status-select" className="form-label">
                Update Task Progress / Status
              </label>
              <div className="status-button-group">
                {STATUS_OPTIONS.map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    disabled={updatingStatus || task.status === statusOption}
                    className={`btn btn-sm ${
                      task.status === statusOption ? 'btn-primary' : 'btn-outline'
                    }`}
                    onClick={() => onStatusChange(task._id, statusOption)}
                  >
                    {statusOption}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-card__footer">
          <small className="text-muted">
            Created {formatDate(task.createdAt)} · Last updated {formatDate(task.updatedAt)}
          </small>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
