const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const regCtrl = require('../controllers/registrationController');

router.get('/my-registrations', protect, regCtrl.getMyRegistrations);
router.post('/register/:eventId', protect, regCtrl.registerForEvent);
router.delete('/:eventId', protect, regCtrl.cancelRegistration);
router.get('/event/:eventId', protect, regCtrl.getEventRegistrations);
router.post('/attendance', protect, regCtrl.markAttendance);

module.exports = router;
