require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});

    // Admin
    const admin = await User.create({ name: 'Admin User', email: 'admin@eventvista.edu', contactNumber: '9999999999', password: 'Admin@123', role: 'admin' });

    // Students across departments
    const depts = ['CSE', 'IT', 'AIDS', 'ECE', 'MECH', 'CSE', 'IT', 'AIDS', 'ECE', 'MECH'];
    const students = [];
    for (let i = 1; i <= 10; i++) {
      const s = await User.create({
        name: `Student ${i} ${['Arun', 'Bala', 'Chitra', 'David', 'Eva', 'Farhan', 'Gita', 'Hari', 'Isha', 'Jay'][i - 1]}`,
        email: `student${i}@college.edu`,
        contactNumber: `900000000${i}`,
        password: 'Student@123',
        role: 'student',
        registerNumber: `2021${depts[i-1]}${1000 + i}`,
        department: depts[i - 1]
      });
      students.push(s);
    }
    console.log('Users created: 1 admin + 10 students');

    const future = (days) => new Date(Date.now() + days * 86400000);

    const eventsData = [
      { title: 'National AI & ML Conference', description: 'Premier event on AI/ML covering deep learning, NLP, and computer vision with industry experts', eventType: 'technical', department: 'CSE', date: future(7), time: '09:00 AM', venue: 'Main Auditorium', maxParticipants: 200, registrationDeadline: future(5), createdBy: students[0]._id, status: 'approved' },
      { title: 'Annual Cultural Fest 2025', description: 'Celebrate diversity through music, dance, and art performances from across the college', eventType: 'cultural', department: 'All', date: future(14), time: '10:00 AM', venue: 'College Ground', maxParticipants: 500, registrationDeadline: future(10), createdBy: students[1]._id, status: 'approved' },
      { title: 'Full Stack Web Dev Bootcamp', description: 'Intensive hands-on workshop: React, Node.js, MongoDB from scratch to production deployment', eventType: 'workshop', department: 'IT', date: future(3), time: '02:00 PM', venue: 'CS Lab Block A', maxParticipants: 60, registrationDeadline: future(2), createdBy: students[2]._id, status: 'approved' },
      { title: 'HackVista 2025', description: '36-hour hackathon for innovative solutions to real-world social and tech problems', eventType: 'hackathon', department: 'CSE', date: future(21), time: '08:00 AM', venue: 'Innovation Hub', maxParticipants: 150, registrationDeadline: future(15), createdBy: students[3]._id, status: 'approved' },
      { title: 'Inter-College Cricket Tournament', description: 'Annual cricket tournament with 10 participating colleges competing for the championship', eventType: 'sports', department: 'MECH', date: future(10), time: '07:00 AM', venue: 'Sports Complex', maxParticipants: 100, registrationDeadline: future(7), createdBy: students[4]._id, status: 'approved' },
      { title: 'Data Science & Analytics Seminar', description: 'Industry experts explore data science career paths, tools, and emerging trends', eventType: 'seminar', department: 'AIDS', date: future(5), time: '11:00 AM', venue: 'Seminar Hall B', maxParticipants: 120, registrationDeadline: future(3), createdBy: students[5]._id, status: 'pending' },
      { title: 'IoT & Embedded Systems Workshop', description: 'Hands-on workshop building IoT devices using Arduino, Raspberry Pi and cloud platforms', eventType: 'workshop', department: 'ECE', date: future(8), time: '09:30 AM', venue: 'Electronics Lab', maxParticipants: 40, registrationDeadline: future(6), createdBy: students[6]._id, status: 'approved' },
      { title: 'Cloud Computing Fundamentals', description: 'Explore AWS, Azure and GCP — from basics to deploying scalable cloud applications', eventType: 'technical', department: 'IT', date: future(12), time: '10:00 AM', venue: 'Seminar Hall A', maxParticipants: 80, registrationDeadline: future(9), createdBy: students[7]._id, status: 'approved' },
      { title: 'Photography & Filmmaking Club Showcase', description: 'Annual showcase of best student photography and short film projects from all departments', eventType: 'cultural', department: 'All', date: future(18), time: '04:00 PM', venue: 'Art Gallery', maxParticipants: 200, registrationDeadline: future(15), createdBy: students[8]._id, status: 'pending' },
      { title: 'Robotics Championship', description: 'Design, build, and compete — inter-college robotics challenge with exciting problem statements', eventType: 'hackathon', department: 'ECE', date: future(25), time: '09:00 AM', venue: 'Robotics Lab', maxParticipants: 60, registrationDeadline: future(20), createdBy: students[9]._id, status: 'approved' },
    ];

    const events = await Event.insertMany(eventsData);
    console.log(`${events.length} events created`);

    // Create registrations
    let regCount = 0;
    for (let i = 0; i < students.length; i++) {
      const approvedEvents = events.filter(e => e.status === 'approved');
      for (const evt of approvedEvents.slice(0, 4)) {
        if (evt.createdBy.toString() !== students[i]._id.toString()) {
          try {
            await Registration.create({ event: evt._id, student: students[i]._id, attendanceStatus: 'registered' });
            regCount++;
          } catch (e) { /* skip duplicates */ }
        }
      }
    }

    // Update registration counts
    for (const evt of events) {
      const count = await Registration.countDocuments({ event: evt._id });
      await Event.findByIdAndUpdate(evt._id, { registeredCount: count });
    }

    console.log(`${regCount} registrations created`);
    console.log('\n============================');
    console.log(' EventVista Demo Credentials');
    console.log('============================');
    console.log(' Admin:   admin@eventvista.edu  /  Admin@123');
    console.log(' Student: student1@college.edu  /  Student@123');
    console.log('============================\n');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();

