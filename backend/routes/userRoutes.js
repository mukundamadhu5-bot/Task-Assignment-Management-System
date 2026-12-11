const express = require('express');
const { getMembers, getProfile } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/members', protect, authorizeRoles('MANAGER'), getMembers);
router.get('/profile', protect, getProfile);

module.exports = router;
