const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

const getStudentDashboard = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id });
  const courseIds = enrollments.map((e) => e.course);

  const enrolledCoursesCount = courseIds.length;
  const assignments = await Assignment.find({ course: { $in: courseIds } });
  const assignmentIds = assignments.map((a) => a._id);

  const mySubmissions = await Submission.find({ student: req.user._id, assignment: { $in: assignmentIds } });
  const submittedIds = new Set(mySubmissions.map((s) => s.assignment.toString()));

  const pendingAssignments = assignments.filter(
    (a) => !submittedIds.has(a._id.toString()) && new Date(a.dueDate) >= new Date()
  ).length;

  const gradedSubmissions = mySubmissions.filter((s) => s.status === 'graded');

  res.json({
    enrolledCoursesCount,
    pendingAssignments,
    submittedAssignments: mySubmissions.length,
    gradedCount: gradedSubmissions.length
  });
};

const getTeacherDashboard = async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id });
  const courseIds = courses.map((c) => c._id);

  const totalCoursesTaught = courses.length;
  const totalStudentsEnrolled = await Enrollment.countDocuments({ course: { $in: courseIds } });
  const assignments = await Assignment.find({ course: { $in: courseIds } });
  const totalAssignmentsCreated = assignments.length;

  const assignmentIds = assignments.map((a) => a._id);
  const recentSubmissions = await Submission.find({ assignment: { $in: assignmentIds } })
    .populate('student', 'name')
    .populate('assignment', 'title')
    .sort({ createdAt: -1 })
    .limit(10)
    .select('-fileData');

  res.json({
    totalCoursesTaught,
    totalStudentsEnrolled,
    totalAssignmentsCreated,
    recentSubmissions: recentSubmissions.filter((s) => s.student && s.assignment)
  });
};

module.exports = { getStudentDashboard, getTeacherDashboard };
