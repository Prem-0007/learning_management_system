const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');

const submitAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  if (!req.file) return res.status(400).json({ message: 'No file provided' });

  let submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });

  if (submission) {
    submission.fileName = req.file.originalname;
    submission.fileData = req.file.buffer.toString('base64');
    submission.contentType = req.file.mimetype;
    submission.status = 'submitted';
    submission.grade = null;
    submission.feedback = '';
    await submission.save();
  } else {
    submission = await Submission.create({
      assignment: assignment._id,
      student: req.user._id,
      fileName: req.file.originalname,
      fileData: req.file.buffer.toString('base64'),
      contentType: req.file.mimetype
    });
  }

  res.status(201).json({
    _id: submission._id,
    fileName: submission.fileName,
    status: submission.status,
    createdAt: submission.createdAt
  });
};

const getMySubmission = async (req, res) => {
  const submission = await Submission.findOne({
    assignment: req.params.assignmentId,
    student: req.user._id
  }).select('-fileData');

  res.json(submission);
};

const getSubmissionsForAssignment = async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId).populate('course');
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

  if (assignment.course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the course instructor can view submissions' });
  }

  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'name email')
    .select('-fileData')
    .sort({ createdAt: -1 });

  res.json(submissions);
};

const gradeSubmission = async (req, res) => {
  const { grade, feedback } = req.body;
  const submission = await Submission.findById(req.params.id).populate({
    path: 'assignment',
    populate: { path: 'course' }
  });
  if (!submission) return res.status(404).json({ message: 'Submission not found' });

  if (submission.assignment.course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the course instructor can grade this submission' });
  }

  submission.grade = grade;
  submission.feedback = feedback || '';
  submission.status = 'graded';
  await submission.save();

  res.json({
    _id: submission._id,
    grade: submission.grade,
    feedback: submission.feedback,
    status: submission.status
  });
};

const getMyGrades = async (req, res) => {
  const submissions = await Submission.find({ student: req.user._id })
    .select('-fileData')
    .populate({ path: 'assignment', select: 'title course', populate: { path: 'course', select: 'title' } })
    .sort({ createdAt: -1 });

  res.json(submissions.filter((s) => s.assignment));
};

module.exports = {
  submitAssignment,
  getMySubmission,
  getSubmissionsForAssignment,
  gradeSubmission,
  getMyGrades
};
