const express = require('express');
const router = express.Router();
const {
  getAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment
} = require('../controllers/assignmentController');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getAssignments).post(requireRole('teacher'), createAssignment);
router.route('/:id').get(getAssignment).put(requireRole('teacher'), updateAssignment).delete(requireRole('teacher'), deleteAssignment);

module.exports = router;
