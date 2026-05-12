const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const notifCtrl = require('../controllers/notificationController');

router.get('/', protect, notifCtrl.getNotifications);
router.put('/mark-all-read', protect, notifCtrl.markAllAsRead);
router.put('/:id/read', protect, notifCtrl.markAsRead);

module.exports = router;
