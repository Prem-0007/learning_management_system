import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';

const AssignmentDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [mySubmission, setMySubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [gradeInputs, setGradeInputs] = useState({});

  const isOwner = user?.role === 'teacher' && assignment?.course?.instructor === user._id;

  const load = async () => {
    setLoading(true);
    try {
      const { data: a } = await api.get(`/assignments/${id}`);
      setAssignment(a);

      if (user.role === 'student') {
        const { data: sub } = await api.get(`/submissions/${id}/mine`);
        setMySubmission(sub);
      } else if (a.course.instructor === user._id) {
        const { data: subs } = await api.get(`/submissions/${id}/all`);
        setSubmissions(subs);
      }
    } catch (err) {
      setError('Assignment not found');
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setBusy(true);
    setError('');
    try {
      await api.post(`/submissions/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await load();
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    }
    setBusy(false);
  };

  const handleDeleteAssignment = async () => {
    if (!confirm('Delete this assignment and all its submissions?')) return;
    await api.delete(`/assignments/${id}`);
    navigate(`/courses/${assignment.course._id}`);
  };

  const handleGrade = async (submissionId) => {
    const input = gradeInputs[submissionId] || {};
    if (!input.grade) return;
    setBusy(true);
    try {
      await api.put(`/submissions/${submissionId}/grade`, {
        grade: input.grade,
        feedback: input.feedback || ''
      });
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Grading failed');
    }
    setBusy(false);
  };

  if (loading) return <Layout><div className="full-loader"><div className="spinner" /></div></Layout>;
  if (!assignment) return <Layout><div className="empty-state glass">{error || 'Assignment not found'}</div></Layout>;

  const isPastDue = new Date(assignment.dueDate) < new Date();

  return (
    <Layout>
      <Reveal>
        <div className="panel glass">
          <Link to={`/courses/${assignment.course._id}`} className="link-more">&larr; Back to course</Link>
          <h1 className="page-title" style={{ marginTop: 10 }}>{assignment.title}</h1>
          <p className="course-meta">Due {new Date(assignment.dueDate).toLocaleDateString()} {isPastDue && <span className="pill pill-danger">Past due</span>}</p>
          <p className="event-description">{assignment.instructions}</p>

          {isOwner && (
            <div className="owner-actions" style={{ marginTop: 12 }}>
              <Link to={`/edit-assignment/${id}`}><button className="secondary">Edit</button></Link>
              <button className="danger" onClick={handleDeleteAssignment}>Delete</button>
            </div>
          )}
        </div>
      </Reveal>

      {error && <div className="error-msg">{error}</div>}

      {user.role === 'student' && (
        <Reveal delay={80}>
          <div className="panel glass">
            <h2>Your Submission</h2>
            {mySubmission ? (
              <div>
                <p className="course-meta">File: {mySubmission.fileName}</p>
                <p className="course-meta">Submitted: {new Date(mySubmission.createdAt).toLocaleString()}</p>
                {mySubmission.status === 'graded' ? (
                  <div className="grade-box">
                    <span className="pill pill-success">Grade: {mySubmission.grade}</span>
                    {mySubmission.feedback && <p className="feedback-text">{mySubmission.feedback}</p>}
                  </div>
                ) : (
                  <span className="pill pill-muted">Awaiting grading</span>
                )}
                <form className="upload-row" style={{ marginTop: 14 }} onSubmit={handleSubmit}>
                  <input type="file" onChange={(e) => setFile(e.target.files[0])} />
                  <button type="submit" disabled={!file || busy}>Resubmit</button>
                </form>
              </div>
            ) : (
              <form className="upload-row" onSubmit={handleSubmit}>
                <input type="file" onChange={(e) => setFile(e.target.files[0])} />
                <button type="submit" disabled={!file || busy}>{busy ? 'Uploading...' : 'Submit'}</button>
              </form>
            )}
          </div>
        </Reveal>
      )}

      {isOwner && (
        <Reveal delay={80}>
          <div className="panel glass">
            <h2>Submissions ({submissions.length})</h2>
            {submissions.length === 0 ? (
              <div className="empty-state">No submissions yet.</div>
            ) : (
              <div className="submission-list">
                {submissions.map((s) => (
                  <div key={s._id} className="submission-item">
                    <div>
                      <strong>{s.student.name}</strong>
                      <p className="course-meta">{s.fileName} · {new Date(s.createdAt).toLocaleString()}</p>
                      {s.status === 'graded' && <span className="pill pill-success">Graded: {s.grade}</span>}
                    </div>
                    <div className="grade-form">
                      <input
                        placeholder="Grade"
                        style={{ maxWidth: 90 }}
                        defaultValue={s.grade || ''}
                        onChange={(e) => setGradeInputs((prev) => ({ ...prev, [s._id]: { ...prev[s._id], grade: e.target.value } }))}
                      />
                      <input
                        placeholder="Feedback"
                        defaultValue={s.feedback || ''}
                        onChange={(e) => setGradeInputs((prev) => ({ ...prev, [s._id]: { ...prev[s._id], feedback: e.target.value } }))}
                      />
                      <button onClick={() => handleGrade(s._id)} disabled={busy}>Save</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      )}
    </Layout>
  );
};

export default AssignmentDetails;
