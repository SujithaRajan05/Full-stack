const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ActivityLog = require('../models/ActivityLog');

// GET /api/admin/students
exports.getStudents = async (req, res) => {
  try {
    const query = { role: 'student' };
    if (req.query.department) query.department = req.query.department;
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { registerNumber: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    const students = await User.find(query).sort({ createdAt: -1 });
    const studentsWithCount = await Promise.all(students.map(async (student) => {
      const [regCount, eventCount] = await Promise.all([
        Registration.countDocuments({ student: student._id }),
        Event.countDocuments({ createdBy: student._id })
      ]);
      return { ...student.toJSON(), registrationCount: regCount, eventCount };
    }));
    res.json({ students: studentsWithCount, total: students.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /api/admin/students/:id/block
exports.toggleBlockStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') return res.status(404).json({ message: 'Student not found' });

    student.isBlocked = !student.isBlocked;
    await student.save({ validateBeforeSave: false });

    await ActivityLog.create({
      admin: req.user._id, action: student.isBlocked ? 'block_student' : 'unblock_student',
      targetType: 'student', targetId: student._id, targetName: student.name,
      details: `Student ${student.isBlocked ? 'blocked' : 'unblocked'}`, ipAddress: req.ip
    });
    res.json({ message: `Student ${student.isBlocked ? 'blocked' : 'unblocked'} successfully`, student });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /api/admin/students/:id
exports.removeStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') return res.status(404).json({ message: 'Student not found' });

    await Registration.deleteMany({ student: student._id });
    await Event.deleteMany({ createdBy: student._id });
    await ActivityLog.create({ admin: req.user._id, action: 'remove_student', targetType: 'student', targetId: student._id, targetName: student.name, ipAddress: req.ip });
    await User.findByIdAndDelete(student._id);
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/admin/activity-logs
exports.getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find().populate('admin', 'name email').sort({ createdAt: -1 }).limit(200);
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/admin/dashboard-stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalEvents, pendingEvents, approvedEvents, totalRegistrations] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'pending' }),
      Event.countDocuments({ status: 'approved' }),
      Registration.countDocuments()
    ]);

    const recentEvents = await Event.find().populate('createdBy', 'name department').sort({ createdAt: -1 }).limit(5);

    const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [deptStats, monthlyRegistrations, byType, topEvents, leaderboard] = await Promise.all([
      Registration.aggregate([
        { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'si' } },
        { $unwind: '$si' },
        { $group: { _id: '$si.department', registrations: { $sum: 1 } } },
        { $sort: { registrations: -1 } }
      ]),
      Registration.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      Event.aggregate([{ $group: { _id: '$eventType', count: { $sum: 1 } } }]),
      Event.find({ status: 'approved' }).sort({ registeredCount: -1 }).limit(5).populate('createdBy', 'name'),
      Registration.aggregate([
        { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'si' } },
        { $unwind: '$si' },
        { $group: { _id: '$si.department', totalRegistrations: { $sum: 1 } } },
        { $sort: { totalRegistrations: -1 } }
      ])
    ]);

    res.json({ totalStudents, totalEvents, pendingEvents, approvedEvents, totalRegistrations, recentEvents, deptStats, monthlyRegistrations, byType, topEvents, leaderboard });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/admin/export/:type
exports.exportData = async (req, res) => {
  try {
    const { type } = req.params;
    let data = [], filename = '';

    if (type === 'events') {
      const events = await Event.find().populate('createdBy', 'name department').sort({ createdAt: -1 });
      data = events.map(e => ({ Title: e.title, Type: e.eventType, Department: e.department, Date: new Date(e.date).toLocaleDateString(), Venue: e.venue, MaxParticipants: e.maxParticipants, Registered: e.registeredCount, Status: e.status, CreatedBy: e.createdBy?.name }));
      filename = 'events_report.csv';
    } else if (type === 'students') {
      const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
      data = students.map(s => ({ Name: s.name, Email: s.email, RegisterNumber: s.registerNumber, Department: s.department, Status: s.isBlocked ? 'Blocked' : 'Active', JoinedAt: new Date(s.createdAt).toLocaleDateString() }));
      filename = 'students_report.csv';
    } else if (type === 'registrations') {
      const regs = await Registration.find().populate('event', 'title department date').populate('student', 'name registerNumber department').sort({ createdAt: -1 });
      data = regs.map(r => ({ Student: r.student?.name, RegisterNumber: r.student?.registerNumber, Department: r.student?.department, Event: r.event?.title, EventDate: r.event?.date ? new Date(r.event.date).toLocaleDateString() : '', EventDept: r.event?.department, Status: r.attendanceStatus }));
      filename = 'registrations_report.csv';
    } else {
      return res.status(400).json({ message: 'Invalid export type. Use: events, students, registrations' });
    }

    if (data.length === 0) return res.status(404).json({ message: 'No data to export' });

    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${(row[h] || '').toString().replace(/"/g, '""')}"`).join(','))].join('\n');

    await ActivityLog.create({ admin: req.user._id, action: 'export_report', targetType: 'report', targetName: filename, details: `Exported ${data.length} records`, ipAddress: req.ip });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
