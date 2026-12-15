const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    expiryDate: { type: Date, required: true },
    isVisible: { type: Boolean, default: true }, // admin-controlled visibility
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

announcementSchema.index({ expiryDate: 1, isVisible: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
