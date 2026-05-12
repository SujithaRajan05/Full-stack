const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register/student', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('contactNumber').trim().notEmpty().withMessage('Contact number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('registerNumber').notEmpty().withMessage('Register number is required'),
  body('department').notEmpty().withMessage('Department is required'),
], auth.registerStudent);

router.post('/register/admin', [
  body('name').trim().notEmpty().withMessage('Admin name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('contactNumber').trim().notEmpty().withMessage('Contact number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('adminCode').notEmpty().withMessage('Admin registration code is required'),
], auth.registerAdmin);

router.post('/login', auth.login);
router.get('/me', protect, auth.getMe);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password/:token', auth.resetPassword);

module.exports = router;
