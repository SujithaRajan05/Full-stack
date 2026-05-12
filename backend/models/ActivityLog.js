const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: {
    type: String,
    enum: ['approve_event', 'reject_event', 'delete_event', 'edit_event',
           'suspend_event', 'remove_student', 'block_student', 'unblock_student',
           'complete_event', 'export_report'],
    required: true
  },
  targetType: { type: String, enum: ['event', 'student', 'report'] },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  targetName: { type: String },
  details: { type: String },
  ipAddress: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
