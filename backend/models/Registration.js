const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contactNumber: { type: String },
  yearOfStudy: { type: String },
  additionalInfo: { type: String },
  attendanceStatus: {
    type: String,
    enum: ['registered', 'attended', 'absent'],
    default: 'registered'
  },
  qrCode: { type: String },
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String },
  registeredAt: { type: Date, default: Date.now },
}, { timestamps: true });

registrationSchema.index({ event: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
