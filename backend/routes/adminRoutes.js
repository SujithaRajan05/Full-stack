const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const adminCtrl = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/students', adminCtrl.getStudents);
router.put('/students/:id/block', adminCtrl.toggleBlockStudent);
router.delete('/students/:id', adminCtrl.removeStudent);
router.get('/activity-logs', adminCtrl.getActivityLogs);
router.get('/dashboard-stats', adminCtrl.getDashboardStats);
router.get('/export/:type', adminCtrl.exportData);

module.exports = router;
