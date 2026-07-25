const express = require('express');
const router = express.Router();
const {
  submitAssignment,
  getMySubmission,
  getSubmissionsForAssignment,
  gradeSubmission,
  getMyGrades
} = require('../controllers/submissionController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/mine', getMyGrades);
router.post('/:assignmentId', requireRole('student'), upload.single('file'), submitAssignment);
router.get('/:assignmentId/mine', requireRole('student'), getMySubmission);
router.get('/:assignmentId/all', requireRole('teacher'), getSubmissionsForAssignment);
router.put('/:id/grade', requireRole('teacher'), gradeSubmission);

module.exports = router;
