const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  eventType: {
    type: String,
    required: true,
    enum: ['technical', 'cultural', 'workshop', 'seminar', 'hackathon', 'sports']
  },
  department: {
    type: String,
    required: true,
    enum: ['CSE', 'IT', 'AIDS', 'ECE', 'MECH', 'CIVIL', 'EEE', 'MBA', 'MCA', 'All']
  },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  venue: { type: String, required: true },
  maxParticipants: { type: Number, required: true, min: 1 },
  registrationDeadline: { type: Date, required: true },
  posterImage: { type: String },
  gallery: [{ type: String }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended', 'completed'],
    default: 'pending'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String },
  qrCode: { type: String },
  registeredCount: { type: Number, default: 0 },
  totalRating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
}, { timestamps: true });

eventSchema.virtual('averageRating').get(function () {
  if (this.ratingCount === 0) return 0;
  return (this.totalRating / this.ratingCount).toFixed(1);
});

eventSchema.virtual('availableSeats').get(function () {
  return Math.max(0, this.maxParticipants - this.registeredCount);
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
