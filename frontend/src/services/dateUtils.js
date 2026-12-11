/**
 * Formats an ISO date string into DD-MM-YYYY or readable format using UTC
 * to stay consistent with backend UTC-midnight date storage.
 */
export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

/**
 * Converts a stored ISO date into YYYY-MM-DD for HTML <input type="date">.
 */
export const toInputDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/**
 * Checks whether deadline is strictly earlier than startDate.
 */
export const isDeadlineBeforeStart = (startDateStr, deadlineStr) => {
  if (!startDateStr || !deadlineStr) return false;
  const start = new Date(`${startDateStr}T00:00:00Z`);
  const deadline = new Date(`${deadlineStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(deadline.getTime())) return false;
  return deadline.getTime() < start.getTime();
};

/**
 * Computes deadline urgency badge metadata relative to today (UTC).
 */
export const getDeadlineMeta = (deadlineValue, status) => {
  if (!deadlineValue) return { label: 'No deadline', tone: 'neutral' };
  if (status === 'Completed') return { label: 'Completed', tone: 'success' };

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const deadline = new Date(deadlineValue);
  const deadlineUtc = Date.UTC(
    deadline.getUTCFullYear(),
    deadline.getUTCMonth(),
    deadline.getUTCDate()
  );

  const diffDays = Math.round((deadlineUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `Overdue by ${Math.abs(diffDays)}d`, tone: 'danger' };
  }
  if (diffDays === 0) {
    return { label: 'Due today', tone: 'warning' };
  }
  if (diffDays <= 3) {
    return { label: `Due in ${diffDays}d`, tone: 'warning' };
  }
  return { label: `${diffDays}d remaining`, tone: 'info' };
};
