import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';

const CourseDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [materialFile, setMaterialFile] = useState(null);
  const [materials, setMaterials] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: c }, { data: a }, { data: mine }] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get('/assignments', { params: { courseId: id } }),
        api.get('/courses/mine')
      ]);
      setCourse(c);
      setMaterials(c.materials || []);
      setAssignments(a);
      setMyCourses(mine);
    } catch (err) {
      setError('Course not found');
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const isEnrolled = user?.role === 'student' && myCourses.some((c) => c._id === id);
  const isOwner = user?.role === 'teacher' && course?.instructor?._id === user._id;

  const handleEnroll = async () => {
    setBusy(true);
    setError('');
    try {
      await api.post(`/courses/${id}/enroll`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Enrollment failed');
    }
    setBusy(false);
  };

  const handleDeleteCourse = async () => {
    if (!confirm('Delete this course? This removes all its assignments and submissions too.')) return;
    await api.delete(`/courses/${id}`);
    navigate('/my-courses');
  };

  const handleUploadMaterial = async (e) => {
    e.preventDefault();
    if (!materialFile) return;
    const formData = new FormData();
    formData.append('file', materialFile);
    setBusy(true);
    try {
      const { data } = await api.post(`/courses/${id}/materials`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMaterials(data.materials);
      setMaterialFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    }
    setBusy(false);
  };

  if (loading) return <Layout><div className="full-loader"><div className="spinner" /></div></Layout>;
  if (!course) return <Layout><div className="empty-state glass">{error || 'Course not found'}</div></Layout>;

  return (
    <Layout>
      <Reveal>
        <div className="course-detail glass">
          <div
            className="course-detail-image"
            style={course.thumbnailUrl ? { backgroundImage: `url(${course.thumbnailUrl})` } : {}}
          >
            {!course.thumbnailUrl && <span className="course-card-placeholder large">{course.title.charAt(0)}</span>}
          </div>
          <div className="course-detail-body">
            <span className="course-category-badge static">{course.category}</span>
            <h1>{course.title}</h1>
            <p className="course-meta">Instructor: {course.instructor?.name}</p>
            <p className="course-description">{course.description}</p>

            {error && <div className="error-msg">{error}</div>}

            <div className="course-detail-footer">
              {user?.role === 'student' && (
                isEnrolled ? (
                  <span className="pill pill-success">You're enrolled</span>
                ) : (
                  <button onClick={handleEnroll} disabled={busy}>{busy ? 'Enrolling...' : 'Enroll Now'}</button>
                )
              )}
              {isOwner && (
                <div className="owner-actions">
                  <Link to={`/edit-course/${id}`}><button className="secondary">Edit Course</button></Link>
                  <Link to={`/create-assignment/${id}`}><button>+ Add Assignment</button></Link>
                  <button className="danger" onClick={handleDeleteCourse}>Delete Course</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Reveal>

      {isOwner && (
        <Reveal delay={50}>
          <div className="panel glass">
            <h2>Course Materials</h2>
            <form className="upload-row" onSubmit={handleUploadMaterial}>
              <input type="file" onChange={(e) => setMaterialFile(e.target.files[0])} />
              <button type="submit" disabled={!materialFile || busy}>Upload</button>
            </form>
            {materials.length === 0 ? (
              <div className="empty-state">No materials uploaded yet.</div>
            ) : (
              <ul className="material-list">
                {materials.map((m) => <li key={m._id}>{m.name}</li>)}
              </ul>
            )}
          </div>
        </Reveal>
      )}

      <Reveal delay={100}>
        <div className="panel glass">
          <h2>Assignments</h2>
          {assignments.length === 0 ? (
            <div className="empty-state">No assignments posted yet.</div>
          ) : (
            <ul className="assignment-list">
              {assignments.map((a) => (
                <li key={a._id}>
                  <Link to={`/assignments/${a._id}`}>
                    <span className="assignment-title">{a.title}</span>
                    <span className="assignment-due">Due {new Date(a.dueDate).toLocaleDateString()}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </Layout>
  );
};

export default CourseDetails;
