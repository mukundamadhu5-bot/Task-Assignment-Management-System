const AppError = require('./AppError');

/**
 * Normalizes a Date object to UTC midnight (YYYY-MM-DD 00:00:00.000Z)
 * so calendar date comparisons are timezone-independent.
 * @param {Date} date
 * @returns {Date}
 */
const toUtcMidnight = (date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

/**
 * Parses a date input (Date instance, YYYY-MM-DD, DD-MM-YYYY, or ISO string)
 * and returns a valid UTC-midnight Date object, or throws an AppError (400).
 * @param {string|Date} value
 * @param {string} fieldLabel
 * @returns {Date}
 */
const parseDateInput = (value, fieldLabel = 'Date') => {
  if (value === undefined || value === null || value === '') {
    throw new AppError(`${fieldLabel} is required.`, 400);
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new AppError(`${fieldLabel} is not a valid date.`, 400);
    }
    return toUtcMidnight(value);
  }

  if (typeof value !== 'string') {
    throw new AppError(`${fieldLabel} must be a valid date string.`, 400);
  }

  const trimmed = value.trim();

  // Support YYYY-MM-DD
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1]);
    const month = Number(isoDateMatch[2]);
    const day = Number(isoDateMatch[3]);
    return buildValidatedUtcDate(year, month, day, fieldLabel);
  }

  // Support DD-MM-YYYY (e.g., 15-12-2026)
  const dmyMatch = /^(\d{2})-(\d{2})-(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    return buildValidatedUtcDate(year, month, day, fieldLabel);
  }

  // Fallback to full ISO 8601 timestamp
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`${fieldLabel} is not a valid date.`, 400);
  }

  return toUtcMidnight(parsed);
};

/**
 * Constructs a UTC midnight date while ensuring calendar overflow (e.g. Feb 30) is rejected.
 */
const buildValidatedUtcDate = (year, month, day, fieldLabel) => {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new AppError(`${fieldLabel} is not a valid calendar date.`, 400);
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new AppError(`${fieldLabel} is not a valid calendar date.`, 400);
  }
  return date;
};

/**
 * Validates startDate and deadline and enforces the mandatory business rule:
 * A task deadline must NOT be earlier than its assignment/start date.
 * @param {string|Date} startInput
 * @param {string|Date} deadlineInput
 * @returns {{ startDate: Date, deadline: Date }}
 */
const validateTaskDates = (startInput, deadlineInput) => {
  const startDate = parseDateInput(startInput, 'Start date');
  const deadline = parseDateInput(deadlineInput, 'Deadline');

  if (deadline.getTime() < startDate.getTime()) {
    throw new AppError(
      'Validation error: Task deadline cannot be earlier than the start date.',
      400
    );
  }

  return { startDate, deadline };
};

module.exports = {
  parseDateInput,
  validateTaskDates,
  toUtcMidnight,
};
