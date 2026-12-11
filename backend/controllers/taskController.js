const mongoose = require('mongoose');
const Task = require('../models/Task');
const { TASK_PRIORITIES, TASK_STATUSES } = require('../models/Task');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateTaskDates } = require('../utils/dateValidation');

const TASK_POPULATE = [
  { path: 'assignedTo', select: 'name email role' },
  { path: 'createdBy', select: 'name email role' },
];

/**
 * Validates that assignedTo is a valid ObjectId referencing a registered MEMBER.
 */
const resolveAssignedMember = async (assignedTo) => {
  if (!assignedTo) {
    throw new AppError('Assigned member (assignedTo) is required.', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
    throw new AppError('Invalid assigned member ID format.', 400);
  }

  const member = await User.findById(assignedTo).select('-password');
  if (!member) {
    throw new AppError('Assigned member not found.', 404);
  }
  if (member.role !== 'MEMBER') {
    throw new AppError('Tasks can only be assigned to registered users with the MEMBER role.', 400);
  }

  return member;
};

/**
 * Computes status counts for a given MongoDB task filter.
 */
const computeTaskSummary = async (baseFilter = {}) => {
  const [counts] = await Task.aggregate([
    { $match: baseFilter },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  return (
    counts || {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    }
  );
};

/**
 * @desc    Create a new task and assign it to a registered member
 * @route   POST /api/tasks
 * @access  Private (MANAGER only)
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, startDate, deadline, assignedTo, priority, status } = req.body;

  if (!title || !description || !startDate || !deadline || !assignedTo) {
    throw new AppError(
      'Please provide title, description, startDate, deadline, and assignedTo.',
      400
    );
  }

  // Enforce mandatory date rule: deadline >= startDate
  const { startDate: validStartDate, deadline: validDeadline } = validateTaskDates(
    startDate,
    deadline
  );

  await resolveAssignedMember(assignedTo);

  if (priority && !TASK_PRIORITIES.includes(priority)) {
    throw new AppError(`Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}.`, 400);
  }
  if (status && !TASK_STATUSES.includes(status)) {
    throw new AppError(`Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`, 400);
  }

  const task = await Task.create({
    title: String(title).trim(),
    description: String(description).trim(),
    startDate: validStartDate,
    deadline: validDeadline,
    assignedTo,
    createdBy: req.user._id,
    priority: priority || 'Medium',
    status: status || 'Pending',
  });

  await task.populate(TASK_POPULATE);

  res.status(201).json({
    success: true,
    message: 'Task created and assigned successfully.',
    task,
  });
});

/**
 * @desc    Get all tasks (with optional status/priority/member/search filters)
 * @route   GET /api/tasks
 * @access  Private (MANAGER only)
 */
const getAllTasks = asyncHandler(async (req, res) => {
  const { status, priority, assignedTo, search } = req.query;
  const filter = {};

  if (status && TASK_STATUSES.includes(status)) {
    filter.status = status;
  }
  if (priority && TASK_PRIORITIES.includes(priority)) {
    filter.priority = priority;
  }
  if (assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      throw new AppError('Invalid assignedTo user ID filter.', 400);
    }
    filter.assignedTo = assignedTo;
  }
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [tasks, summary] = await Promise.all([
    Task.find(filter).populate(TASK_POPULATE).sort({ createdAt: -1 }),
    computeTaskSummary({}),
  ]);

  res.status(200).json({
    success: true,
    count: tasks.length,
    summary,
    tasks,
  });
});

/**
 * @desc    Get tasks assigned to the authenticated user
 * @route   GET /api/tasks/my-tasks
 * @access  Private (MEMBER or MANAGER)
 */
const getMyTasks = asyncHandler(async (req, res) => {
  const { status, priority, search } = req.query;
  const baseFilter = { assignedTo: req.user._id };
  const filter = { ...baseFilter };

  if (status && TASK_STATUSES.includes(status)) {
    filter.status = status;
  }
  if (priority && TASK_PRIORITIES.includes(priority)) {
    filter.priority = priority;
  }
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [tasks, summary] = await Promise.all([
    Task.find(filter).populate(TASK_POPULATE).sort({ deadline: 1, createdAt: -1 }),
    computeTaskSummary(baseFilter),
  ]);

  res.status(200).json({
    success: true,
    count: tasks.length,
    summary,
    tasks,
  });
});

/**
 * @desc    Get single task details by ID
 * @route   GET /api/tasks/:id
 * @access  Private (MANAGER or assigned MEMBER)
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(TASK_POPULATE);

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (
    req.user.role === 'MEMBER' &&
    String(task.assignedTo?._id || task.assignedTo) !== String(req.user._id)
  ) {
    throw new AppError('Forbidden: You can only view tasks assigned to you.', 403);
  }

  res.status(200).json({
    success: true,
    task,
  });
});

/**
 * @desc    Update task details (and/or reassign task)
 * @route   PUT /api/tasks/:id
 * @access  Private (MANAGER only)
 */
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const { title, description, startDate, deadline, assignedTo, priority, status } = req.body;

  // Validate effective startDate and deadline even on partial updates
  const effectiveStartInput = startDate !== undefined ? startDate : task.startDate;
  const effectiveDeadlineInput = deadline !== undefined ? deadline : task.deadline;
  const { startDate: validStartDate, deadline: validDeadline } = validateTaskDates(
    effectiveStartInput,
    effectiveDeadlineInput
  );

  if (assignedTo !== undefined) {
    await resolveAssignedMember(assignedTo);
    task.assignedTo = assignedTo;
  }

  if (title !== undefined) {
    task.title = String(title).trim();
  }
  if (description !== undefined) {
    task.description = String(description).trim();
  }
  if (priority !== undefined) {
    if (!TASK_PRIORITIES.includes(priority)) {
      throw new AppError(`Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}.`, 400);
    }
    task.priority = priority;
  }
  if (status !== undefined) {
    if (!TASK_STATUSES.includes(status)) {
      throw new AppError(`Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`, 400);
    }
    task.status = status;
  }

  task.startDate = validStartDate;
  task.deadline = validDeadline;

  await task.save();
  await task.populate(TASK_POPULATE);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    task,
  });
});

/**
 * @desc    Update task progress/status
 * @route   PATCH /api/tasks/:id/status
 * @access  Private (MANAGER or assigned MEMBER)
 */
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    throw new AppError('Status is required.', 400);
  }
  if (!TASK_STATUSES.includes(status)) {
    throw new AppError(`Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`, 400);
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (req.user.role === 'MEMBER' && String(task.assignedTo) !== String(req.user._id)) {
    throw new AppError('Forbidden: You can only update status for tasks assigned to you.', 403);
  }

  task.status = status;
  await task.save();
  await task.populate(TASK_POPULATE);

  res.status(200).json({
    success: true,
    message: 'Task status updated successfully.',
    task,
  });
});

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private (MANAGER only)
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    deletedTaskId: task._id,
  });
});

module.exports = {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
