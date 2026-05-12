const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
const QRCode = require('qrcode');

// POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const { title, description, eventType, department, date, time, venue, maxParticipants, registrationDeadline } = req.body;
    if (!title || !description || !eventType || !department || !date || !time || !venue || !maxParticipants || !registrationDeadline) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const event = await Event.create({
      title, description, eventType, department,
      date: new Date(date), time, venue,
      maxParticipants: parseInt(maxParticipants),
      registrationDeadline: new Date(registrationDeadline),
      posterImage: req.file ? `/uploads/posters/${req.file.filename}` : null,
      createdBy: req.user._id,
      status: req.user.role === 'admin' ? 'approved' : 'pending'
    });

    const qrData = JSON.stringify({ eventId: event._id, title: event.title });
    event.qrCode = await QRCode.toDataURL(qrData);
    await event.save();

    if (req.user.role === 'student') {
      const io = req.app.get('io');
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          recipient: admin._id, sender: req.user._id, type: 'new_event',
          title: 'New Event Pending Approval',
          message: `${req.user.name} created "${title}" — awaiting approval.`,
          relatedEvent: event._id
        });
        if (io) io.to(`user_${admin._id}`).emit('notification', { type: 'new_event', message: `New event "${title}" awaiting approval`, eventId: event._id });
      }
    }

    const populated = await Event.findById(event._id).populate('createdBy', 'name department email');
    res.status(201).json({ message: 'Event created successfully!', event: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/events
exports.getAllEvents = async (req, res) => {
  try {
    const query = {};
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.max(parseInt(req.query.limit || '12', 10), 1);
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort = {};
    sort[sortBy] = sortOrder;

    if (req.user.role === 'student') query.status = 'approved';
    if (req.query.department && req.query.department !== 'All') query.department = req.query.department;
    if (req.query.eventType) query.eventType = req.query.eventType;
    if (req.query.status) query.status = req.query.status;
    if (req.query.search) query.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } }
    ];
    if (req.query.upcoming === 'true') query.date = { $gte: new Date() };

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('createdBy', 'name department email')
        .populate('approvedBy', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Event.countDocuments(query)
    ]);

    res.json({
      events,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/events/my-events
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/events/:id
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name department email registerNumber')
      .populate('approvedBy', 'name');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this event' });
    }
    if (req.user.role === 'student' && event.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot edit event after admin review' });
    }

    const fields = ['title', 'description', 'eventType', 'department', 'date', 'time', 'venue', 'maxParticipants', 'registrationDeadline'];
    fields.forEach(f => { if (req.body[f] !== undefined) event[f] = req.body[f]; });
    if (req.file) event.posterImage = `/uploads/posters/${req.file.filename}`;
    if (req.user.role === 'student') event.status = 'pending';

    await event.save();

    if (req.user.role === 'admin' && event.createdBy.toString() !== req.user._id.toString()) {
      const io = req.app.get('io');
      await Notification.create({ recipient: event.createdBy, sender: req.user._id, type: 'event_updated', title: 'Event Updated', message: `Admin updated your event "${event.title}"`, relatedEvent: event._id });
      if (io) io.to(`user_${event.createdBy}`).emit('notification', { type: 'event_updated', message: `Your event "${event.title}" was updated` });
    }

    await ActivityLog.create({ admin: req.user._id, action: 'edit_event', targetType: 'event', targetId: event._id, targetName: event.title, ipAddress: req.ip });
    res.json({ message: 'Event updated successfully!', event });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }
    if (req.user.role === 'student' && event.status === 'approved') {
      return res.status(400).json({ message: 'Cannot delete an approved event. Contact admin.' });
    }

    await Registration.deleteMany({ event: event._id });
    await Event.findByIdAndDelete(event._id);

    if (req.user.role === 'admin') {
      await ActivityLog.create({ admin: req.user._id, action: 'delete_event', targetType: 'event', targetId: event._id, targetName: event.title, ipAddress: req.ip });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /api/events/:id/approval
exports.approveEvent = async (req, res) => {
  try {
    const { action } = req.body;
    const reason = req.body.reason || req.body.rejectionReason;
    const event = await Event.findById(req.params.id).populate('createdBy', 'name _id');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (action === 'approve') { event.status = 'approved'; event.approvedBy = req.user._id; }
    else if (action === 'reject') { event.status = 'rejected'; event.rejectionReason = reason; }
    else if (action === 'suspend') { event.status = 'suspended'; }
    else if (action === 'complete') { event.status = 'completed'; }
    await event.save();

    const notifType = action === 'approve' ? 'event_approved' : 'event_rejected';
    const notifTitle = action === 'approve' ? 'Event Approved' : 'Event ' + (action === 'reject' ? 'Rejected' : 'Updated');
    const notifMsg = action === 'approve'
      ? `Your event "${event.title}" has been approved!`
      : `Your event "${event.title}" was ${action}ed. ${reason ? 'Reason: ' + reason : ''}`;

    if (['approve', 'reject'].includes(action)) {
      await Notification.create({ recipient: event.createdBy._id, sender: req.user._id, type: notifType, title: notifTitle, message: notifMsg, relatedEvent: event._id });
      const io = req.app.get('io');
      if (io) io.to(`user_${event.createdBy._id}`).emit('notification', { type: notifType, title: notifTitle, message: notifMsg, eventId: event._id });
    }

    await ActivityLog.create({ admin: req.user._id, action: action === 'approve' ? 'approve_event' : 'reject_event', targetType: 'event', targetId: event._id, targetName: event.title, details: reason || `${action}d by admin`, ipAddress: req.ip });
    res.json({ message: `Event ${action}d successfully`, event });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/events/stats
exports.getEventStats = async (req, res) => {
  try {
    const [
      total,
      approved,
      pending,
      rejected,
      totalRegistrations,
      byDepartment,
      byType,
      monthlyEvents,
      deptParticipation
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ status: 'approved' }),
      Event.countDocuments({ status: 'pending' }),
      Event.countDocuments({ status: 'rejected' }),
      Registration.countDocuments(),
      Event.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Event.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$eventType', count: { $sum: 1 } } }
      ]),
      Event.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      Registration.aggregate([
        { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'studentInfo' } },
        { $unwind: '$studentInfo' },
        { $group: { _id: '$studentInfo.department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    const participantStats = await Event.aggregate([
      {
        $group: {
          _id: null,
          totalParticipants: { $sum: { $ifNull: ['$registeredCount', 0] } },
          totalAttendance: { $sum: { $ifNull: ['$attendanceCount', 0] } }
        }
      }
    ]);

    res.json({
      total,
      approved,
      pending,
      rejected,
      byDepartment,
      byType,
      monthlyEvents,
      totalRegistrations,
      deptParticipation,
      totalEvents: total,
      totalParticipants: participantStats[0]?.totalParticipants || 0,
      totalAttendance: participantStats[0]?.totalAttendance || 0,
      eventsByDepartment: byDepartment,
      eventsByType: byType,
      eventsOverTime: monthlyEvents
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/events/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const [deptStats, topStudents, totalStudents, approvedEvents] = await Promise.all([
      Registration.aggregate([
        { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'studentInfo' } },
        { $unwind: '$studentInfo' },
        {
          $group: {
            _id: '$studentInfo.department',
            registrations: { $sum: 1 },
            studentsSet: { $addToSet: '$studentInfo._id' }
          }
        },
        {
          $project: {
            _id: 1,
            registrations: 1,
            students: { $size: '$studentsSet' }
          }
        },
        { $sort: { registrations: -1 } }
      ]),
      Registration.aggregate([
        { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'studentInfo' } },
        { $unwind: '$studentInfo' },
        {
          $group: {
            _id: '$student',
            name: { $first: '$studentInfo.name' },
            department: { $first: '$studentInfo.department' },
            registrations: { $sum: 1 }
          }
        },
        { $sort: { registrations: -1 } },
        { $limit: 10 }
      ]),
      User.countDocuments({ role: 'student' }),
      Event.countDocuments({ status: 'approved' })
    ]);

    res.json({
      deptStats,
      topStudents,
      totalStudents,
      approvedEvents
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/events/:id/rate
exports.rateEvent = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const registration = await Registration.findOne({ event: req.params.id, student: req.user._id });
    if (!registration) return res.status(400).json({ message: 'You must be registered to rate this event' });
    if (registration.rating) return res.status(400).json({ message: 'You have already rated this event' });

    registration.rating = rating;
    registration.review = review;
    await registration.save();

    const event = await Event.findById(req.params.id);
    event.totalRating += rating;
    event.ratingCount += 1;
    await event.save();

    res.json({ message: 'Rating submitted!', averageRating: event.averageRating });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
