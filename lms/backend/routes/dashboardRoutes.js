const express = require('express');
const router = express.Router();
const { getStudentDashboard, getTeacherDashboard } = require('../controllers/dashboardController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/student', protect, requireRole('student'), getStudentDashboard);
router.get('/teacher', protect, requireRole('teacher'), getTeacherDashboard);

module.exports = router;
