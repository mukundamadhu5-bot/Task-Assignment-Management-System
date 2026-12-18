import { CalendarDays, CircleCheck, Clock3 } from 'lucide-react';

function dateLabel(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
function statusClass(status) {
  const value = String(status || 'PENDING').toUpperCase();
  if (value === 'COMPLETED' || value === 'DONE') return 'status-done';
  if (value === 'IN_PROGRESS' || value === 'IN PROGRESS') return 'status-progress';
  return 'status-pending';
}

export default function TaskTable({ tasks, manager = false, onStatusChange }) {
  if (!tasks.length) return <div className="empty-state"><div className="empty-icon"><CircleCheck size={25}/></div><h3>No tasks yet</h3><p>Tasks will appear here once they are created or assigned.</p></div>;
  return <div className="table-wrap"><table><thead><tr><th>Task</th>{manager && <th>Assigned to</th>}<th>Start date</th><th>Deadline</th><th>Status</th>{!manager && <th>Update progress</th>}</tr></thead><tbody>{tasks.map((task) => <tr key={task._id || task.id}><td><strong>{task.title || 'Untitled task'}</strong><small className="cell-description">{task.description || 'No description provided'}</small></td>{manager && <td>{task.assignedTo?.name || task.member?.name || task.assignee?.name || task.assignedTo?.email || 'Member'}</td>}<td><span className="date-cell"><CalendarDays size={14}/>{dateLabel(task.startDate || task.assignmentDate)}</span></td><td><span className="date-cell"><Clock3 size={14}/>{dateLabel(task.deadline || task.dueDate)}</span></td><td><span className={`status-pill ${statusClass(task.status)}`}>{String(task.status || 'PENDING').replace('_', ' ')}</span></td>{!manager && <td><select className="status-select" value={task.status || 'PENDING'} onChange={(e) => onStatusChange(task._id || task.id, e.target.value)}><option value="PENDING">Pending</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select></td>}</tr>)}</tbody></table></div>;
}
