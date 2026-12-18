
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );

// Safe user response
const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// ========================================
// MEMBER REGISTRATION
// POST /api/auth/register
// ========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const exists = await User.findOne({
      email: normalizedEmail,
    });

    if (exists) {
      return res.status(409).json({
        message: 'Email already registered',
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    // Public registration always creates MEMBER
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashed,
      role: 'MEMBER',
    });

    res.status(201).json({
      message: 'Member account created successfully',
      token: signToken(user),
      user: userPayload(user),
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
});

// ========================================
// FIRST MANAGER ACCOUNT SETUP
// POST /api/auth/bootstrap-manager
// ========================================
router.post('/bootstrap-manager', async (req, res) => {
  try {
    const secret = req.headers['x-bootstrap-secret'];

    if (
      !process.env.BOOTSTRAP_MANAGER_SECRET ||
      secret !== process.env.BOOTSTRAP_MANAGER_SECRET
    ) {
      return res.status(403).json({
        message: 'Invalid setup secret',
      });
    }

    // Only one Manager can be created using this endpoint
    const existingManager = await User.findOne({
      role: 'MANAGER',
    });

    if (existingManager) {
      return res.status(403).json({
        message: 'A Manager account already exists',
      });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered',
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const manager = await User.create({
      name,
      email: normalizedEmail,
      password: hashed,
      role: 'MANAGER',
    });

    res.status(201).json({
      message: 'Manager account created successfully',
      user: userPayload(manager),
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
});

// ========================================
// LOGIN
// POST /api/auth/login
// ========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    res.json({
      token: signToken(user),
      user: userPayload(user),
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
});

// ========================================
// GET CURRENT USER
// GET /api/auth/me
// ========================================
router.get('/me', protect, (req, res) => {
  res.json({
    user: userPayload(req.user),
  });
});

module.exports = router;
