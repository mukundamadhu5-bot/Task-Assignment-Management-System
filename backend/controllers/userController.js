const User = require('../models/User');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all registered team members with task workload stats
 * @route   GET /api/users/members
 * @access  Private (MANAGER only)
 */
const getMembers = asyncHandler(async (req, res) => {
  const members = await User.find({ role: 'MEMBER' })
    .select('-password')
    .sort({ createdAt: -1 })
    .lean();

  const stats = await Task.aggregate([
    {
      $group: {
        _id: '$assignedTo',
        totalTasks: { $sum: 1 },
        pendingTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsByMemberId = new Map(
    stats.map((entry) => [
      String(entry._id),
      {
        totalTasks: entry.totalTasks,
        pendingTasks: entry.pendingTasks,
        inProgressTasks: entry.inProgressTasks,
        completedTasks: entry.completedTasks,
      },
    ])
  );

  const enrichedMembers = members.map((member) => ({
    ...member,
    taskStats: statsByMemberId.get(String(member._id)) || {
      totalTasks: 0,
      pendingTasks: 0,
      inProgressTasks: 0,
      completedTasks: 0,
    },
  }));

  res.status(200).json({
    success: true,
    count: enrichedMembers.length,
    members: enrichedMembers,
  });
});

/**
 * @desc    Get authenticated user profile
 * @route   GET /api/users/profile
 * @access  Private (MANAGER or MEMBER)
 */
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
});

module.exports = {
  getMembers,
  getProfile,
};
