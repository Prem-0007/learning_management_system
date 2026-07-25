const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Submission = require('../models/Submission');

const getAssignments = async (req, res) => {
  const { courseId } = req.query;
  const query = {};
  if (courseId) query.course = courseId;

  const assignments = await Assignment.find(query).populate('course', 'title instructor').sort({ dueDate: 1 });
  res.json(assignments);
};

const getAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id).populate('course', 'title instructor');
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  res.json(assignment);
};

const createAssignment = async (req, res) => {
  const { course: courseId, title, instructions, dueDate } = req.body;

  if (!courseId || !title || !instructions || !dueDate) {
    return res.status(400).json({ message: 'Missing required assignment fields' });
  }

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the course instructor can create assignments' });
  }

  const assignment = await Assignment.create({ course: courseId, title, instructions, dueDate });
  res.status(201).json(assignment);
};

const updateAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id).populate('course');
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

  if (assignment.course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the course instructor can edit this assignment' });
  }

  const { title, instructions, dueDate } = req.body;
  Object.assign(assignment, { title, instructions, dueDate });
  await assignment.save();
  res.json(assignment);
};

const deleteAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.id).populate('course');
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

  if (assignment.course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the course instructor can delete this assignment' });
  }

  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();
  res.json({ message: 'Assignment removed' });
};

module.exports = { getAssignments, getAssignment, createAssignment, updateAssignment, deleteAssignment };
