export const StatusBadge = ({ status }) => {
  const map = {
    Pending: 'badge badge-pending',
    'In Progress': 'badge badge-progress',
    Completed: 'badge badge-completed',
  };
  return <span className={map[status] || 'badge'}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const map = {
    Low: 'badge priority-low',
    Medium: 'badge priority-medium',
    High: 'badge priority-high',
    Urgent: 'badge priority-urgent',
  };
  return <span className={map[priority] || 'badge'}>{priority}</span>;
};

export const RoleBadge = ({ role }) => {
  const cls = role === 'MANAGER' ? 'badge role-manager' : 'badge role-member';
  return <span className={cls}>{role}</span>;
};
