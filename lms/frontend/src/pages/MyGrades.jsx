import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import Reveal from '../components/Reveal';

const MyGrades = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/submissions/mine').then(({ data }) => {
      setSubmissions(data);
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      <h1 className="page-title">My Grades</h1>

      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : submissions.length === 0 ? (
        <div className="empty-state glass">
          No submissions yet. <Link to="/my-courses">Go to My Learning</Link>
        </div>
      ) : (
        <div className="reg-list">
          {submissions.map((s, i) => (
            <Reveal key={s._id} delay={i * 40}>
              <div className="reg-item glass">
                <div>
                  <h3>{s.assignment.title}</h3>
                  <p className="course-meta">{s.assignment.course?.title}</p>
                  <p className="course-meta">Submitted {new Date(s.createdAt).toLocaleDateString()}</p>
                  {s.feedback && <p className="feedback-text">{s.feedback}</p>}
                </div>
                <div className="reg-actions">
                  {s.status === 'graded' ? (
                    <span className="pill pill-success">Grade: {s.grade}</span>
                  ) : (
                    <span className="pill pill-muted">Pending</span>
                  )}
                  <Link to={`/assignments/${s.assignment._id}`}><button className="secondary">View</button></Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MyGrades;
