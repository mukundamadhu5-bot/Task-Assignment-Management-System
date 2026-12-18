
const express = require('express');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/members
router.get('/members', protect, authorize('MANAGER'), async (req, res) => {
  try {
    const members = await User.find({ role: 'MEMBER' })
      .select('name email role')
      .sort({ name: 1 });

    res.json({ members });
  } catch (err) {
    res.status(500).json({
      message: 'Failed to fetch team members'
    });
  }
});

module.exports = router;
