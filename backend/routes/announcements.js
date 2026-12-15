const express = require('express');
const Announcement = require('../models/Announcement');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Every announcement route requires a valid JWT
router.use(protect);

// ---------- EMPLOYEE (and ADMIN) ----------
// GET /api/announcements/active
// CRITICAL BUSINESS RULE: only visible AND not-expired announcements.
// The expiry filter runs in the database query using the current server time,
// so results always reflect real-time state.
router.get('/active', authorize('EMPLOYEE', 'ADMIN'), async (req, res) => {
  try {
    const now = new Date();
    const items = await Announcement.find({
      isVisible: true,
      expiryDate: { $gt: now },
    })
      .select('-createdBy')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ---------- ADMIN only ----------
// GET /api/announcements  - all announcements with computed status
router.get('/', authorize('ADMIN'), async (req, res) => {
  try {
    const now = new Date();
    const items = await Announcement.find().sort({ createdAt: -1 });
    res.json(
      items.map((a) => {
        const obj = a.toObject();
        obj.isExpired = a.expiryDate <= now;
        obj.status = obj.isExpired ? 'EXPIRED' : a.isVisible ? 'ACTIVE' : 'HIDDEN';
        return obj;
      })
    );
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/announcements
router.post('/', authorize('ADMIN'), async (req, res) => {
  try {
    const { title, description, expiryDate } = req.body;
    if (!title || !description || !expiryDate) {
      return res.status(400).json({ message: 'Title, description and expiry date are required' });
    }
    const expiry = new Date(expiryDate);
    if (isNaN(expiry.getTime())) {
      return res.status(400).json({ message: 'Invalid expiry date' });
    }
    if (expiry <= new Date()) {
      return res.status(400).json({ message: 'Expiry date must be in the future' });
    }
    const created = await Announcement.create({
      title,
      description,
      expiryDate: expiry,
      createdBy: req.user._id,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/announcements/:id
router.put('/:id', authorize('ADMIN'), async (req, res) => {
  try {
    const { title, description, expiryDate, isVisible } = req.body;
    const update = {};
    if (title !== undefined) update.title = title;
    if (description !== undefined) update.description = description;
    if (isVisible !== undefined) update.isVisible = !!isVisible;
    if (expiryDate !== undefined) {
      const expiry = new Date(expiryDate);
      if (isNaN(expiry.getTime())) {
        return res.status(400).json({ message: 'Invalid expiry date' });
      }
      update.expiryDate = expiry;
    }
    const updated = await Announcement.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Announcement not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Invalid request', error: err.message });
  }
});

// PATCH /api/announcements/:id/visibility  - show/hide toggle
router.patch('/:id/visibility', authorize('ADMIN'), async (req, res) => {
  try {
    const item = await Announcement.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Announcement not found' });
    item.isVisible = !item.isVisible;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: 'Invalid request', error: err.message });
  }
});

// DELETE /api/announcements/:id
router.delete('/:id', authorize('ADMIN'), async (req, res) => {
  try {
    const removed = await Announcement.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid request', error: err.message });
  }
});

module.exports = router;
