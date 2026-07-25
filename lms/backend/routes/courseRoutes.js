const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  getMyCourses,
  uploadMaterial
} = require('../controllers/courseController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/mine', getMyCourses);
router.route('/').get(getCourses).post(requireRole('teacher'), createCourse);
router.route('/:id').get(getCourse).put(requireRole('teacher'), updateCourse).delete(requireRole('teacher'), deleteCourse);
router.post('/:id/enroll', requireRole('student'), enrollCourse);
router.post('/:id/materials', requireRole('teacher'), upload.single('file'), uploadMaterial);

module.exports = router;
