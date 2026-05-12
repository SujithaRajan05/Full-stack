const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const User = require('../models/User');
const QRCode = require('qrcode');

// POST /api/registrations/register/:eventId
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.status !== 'approved') return res.status(400).json({ message: 'Event is not available for registration' });
    if (new Date() > event.registrationDeadline) return res.status(400).json({ message: 'Registration deadline has passed' });
    if (event.registeredCount >= event.maxParticipants) return res.status(400).json({ message: 'Event is full' });

    const existing = await Registration.findOne({ event: event._id, student: req.user._id });
    if (existing) return res.status(400).json({ message: 'You are already registered for this event' });

    const qrData = JSON.stringify({ eventId: event._id, studentId: req.user._id, title: event.title, name: req.user.name });
    const qrCode = await QRCode.toDataURL(qrData);

    const { contactNumber, yearOfStudy, additionalInfo } = req.body || {};
    if (!contactNumber || !String(contactNumber).trim()) {
      return res.status(400).json({ message: 'Contact number is required for registration' });
    }
    if (!yearOfStudy || !String(yearOfStudy).trim()) {
      return res.status(400).json({ message: 'Year of study is required for registration' });
    }

    const registration = await Registration.create({
      event: event._id,
      student: req.user._id,
      qrCode,
      contactNumber: String(contactNumber).trim(),
      yearOfStudy: String(yearOfStudy).trim(),
      additionalInfo: additionalInfo ? String(additionalInfo).trim() : '',
    });

    event.registeredCount += 1;
    await event.save();

    await Notification.create({
      recipient: event.createdBy, sender: req.user._id, type: 'new_registration',
      title: 'New Registration', message: `${req.user.name} registered for your event "${event.title}"`,
      relatedEvent: event._id
    });

    if (event.registeredCount >= event.maxParticipants) {
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({ recipient: admin._id, type: 'new_registration', title: 'Event at Max Capacity', message: `Event "${event.title}" has reached maximum participants`, relatedEvent: event._id });
      }
    }

    const io = req.app.get('io');
    if (io) io.to(`user_${event.createdBy}`).emit('new_registration', { eventId: event._id, studentName: req.user.name });

    res.status(201).json({ message: 'Successfully registered for event!', registration });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Already registered for this event' });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /api/registrations/:eventId
exports.cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({ event: req.params.eventId, student: req.user._id });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });

    await Registration.findByIdAndDelete(registration._id);
    await Event.findByIdAndUpdate(req.params.eventId, { $inc: { registeredCount: -1 } });
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/registrations/my-registrations
exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate({ path: 'event', populate: { path: 'createdBy', select: 'name department' } })
      .sort({ registeredAt: -1 });
    res.json({ registrations });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/registrations/event/:eventId
exports.getEventRegistrations = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('student', 'name email department registerNumber')
      .sort({ registeredAt: -1 });
    res.json({ registrations, total: registrations.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/registrations/attendance
exports.markAttendance = async (req, res) => {
  try {
    const { qrData } = req.body;
    const data = JSON.parse(qrData);
    const registration = await Registration.findOne({ event: data.eventId, student: data.studentId });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    registration.attendanceStatus = 'attended';
    await registration.save();
    res.json({ message: 'Attendance marked successfully', registration });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
