const mongoose = require('mongoose');
const { STATUSES } = require('../config/constants');

const applicationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    isEmailValid: { type: Boolean, default: true },
    // Lowercased "name|role|city" used to detect duplicates per user
    dedupeKey: { type: String, required: true },
  },
  { timestamps: true }
);

applicationSchema.index({ owner: 1, dedupeKey: 1 });

module.exports = mongoose.model('Application', applicationSchema);
