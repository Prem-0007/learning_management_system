const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

const getCourses = async (req, res) => {
  const { search, category, sort, page = 1, limit = 9 } = req.query;
  const query = {};

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }
  if (category) {
    query.category = category;
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'title') sortOption = { title: 1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));

  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .select('-materials')
    .populate('instructor', 'name email')
    .sort(sortOption)
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({
    courses,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum)
  });
};

const getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name email');
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json(course);
};

const createCourse = async (req, res) => {
  const { title, description, category, thumbnailUrl } = req.body;

  if (!title || !description || !category) {
    return res.status(400).json({ message: 'Missing required course fields' });
  }

  const course = await Course.create({
    title,
    description,
    category,
    thumbnailUrl: thumbnailUrl || '',
    instructor: req.user._id
  });

  res.status(201).json(course);
};

const updateCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the instructor can edit this course' });
  }

  const { title, description, category, thumbnailUrl } = req.body;
  Object.assign(course, { title, description, category, thumbnailUrl });
  await course.save();
  res.json(course);
};

const deleteCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the instructor can delete this course' });
  }

  const assignments = await Assignment.find({ course: course._id });
  const assignmentIds = assignments.map((a) => a._id);
  await Submission.deleteMany({ assignment: { $in: assignmentIds } });
  await Assignment.deleteMany({ course: course._id });
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({ message: 'Course removed' });
};

const enrollCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const existing = await Enrollment.findOne({ course: course._id, student: req.user._id });
  if (existing) {
    return res.status(400).json({ message: 'Already enrolled in this course' });
  }

  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  res.status(201).json(enrollment);
};

const getMyCourses = async (req, res) => {
  if (req.user.role === 'teacher') {
    const courses = await Course.find({ instructor: req.user._id })
      .select('-materials')
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });
    return res.json(courses);
  }

  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', select: '-materials', populate: { path: 'instructor', select: 'name' } })
    .sort({ createdAt: -1 });

  res.json(enrollments.filter((e) => e.course).map((e) => e.course));
};

const uploadMaterial = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (course.instructor.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the instructor can upload materials' });
  }
  if (!req.file) return res.status(400).json({ message: 'No file provided' });

  course.materials.push({
    name: req.file.originalname,
    data: req.file.buffer.toString('base64'),
    contentType: req.file.mimetype
  });
  await course.save();

  res.status(201).json({ message: 'Material uploaded', materials: course.materials.map((m) => ({ _id: m._id, name: m.name, uploadedAt: m.uploadedAt })) });
};

module.exports = {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  getMyCourses,
  uploadMaterial
};
