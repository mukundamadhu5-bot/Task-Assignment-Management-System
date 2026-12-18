
const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All task routes require login
router.use(protect);

// GET /api/tasks
// Manager sees all tasks; Member sees only assigned tasks
router.get('/', async (req, res) => {
  try {
    const filter = req.user.role === 'MANAGER'
      ? {}
      : { assignedTo: req.user._id };

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// POST /api/tasks
// Only Manager can create and assign tasks
router.post('/', authorize('MANAGER'), async (req, res) => {
  try {
    const { title, description, assignedTo, startDate, deadline } = req.body;

    if (!title || !assignedTo || !startDate || !deadline) {
      return res.status(400).json({
        message: 'Title, assigned member, start date and deadline are required'
      });
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({ message: 'Invalid member ID' });
    }

    const member = await User.findOne({
      _id: assignedTo,
      role: 'MEMBER'
    });

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    const start = new Date(startDate);
    const end = new Date(deadline);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({ message: 'Invalid task dates' });
    }

    if (end < start) {
      return res.status(400).json({
        message: 'Deadline cannot be earlier than the start date'
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      assignedTo: member._id,
      assignedBy: req.user._id,
      startDate: start,
      deadline: end
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email');

    res.status(201).json({
      message: 'Task created and assigned successfully',
      task: populatedTask
    });
  } catch (err) {
    res.status(500).json({
      message: 'Failed to create task',
      error: err.message
    });
  }
});

// PATCH /api/tasks/:id/status
// Member can update only their own task
router.patch('/:id/status', authorize('MEMBER'), async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid task status' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      assignedTo: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found or not assigned to you'
      });
    }

    task.status = status;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email');

    res.json({
      message: 'Task progress updated successfully',
      task: updatedTask
    });
  } catch (err) {
    res.status(500).json({
      message: 'Failed to update task',
      error: err.message
    });
  }
});

module.exports = router;
