const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const eventCtrl = require('../controllers/eventController');

router.get('/stats', protect, eventCtrl.getEventStats);
router.get('/my-events', protect, eventCtrl.getMyEvents);
router.get('/leaderboard', protect, eventCtrl.getLeaderboard);
router.get('/', protect, eventCtrl.getAllEvents);
router.get('/:id', protect, eventCtrl.getEvent);
router.post('/', protect, upload.single('posterImage'), eventCtrl.createEvent);
router.put('/:id', protect, upload.single('posterImage'), eventCtrl.updateEvent);
router.delete('/:id', protect, eventCtrl.deleteEvent);
router.put('/:id/approval', protect, adminOnly, eventCtrl.approveEvent);
router.post('/:id/rate', protect, eventCtrl.rateEvent);

module.exports = router;
