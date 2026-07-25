import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint = user.role === 'teacher' ? '/dashboard/teacher' : '/dashboard/student';
    api.get(endpoint).then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, [user.role]);

  if (loading) return <Layout><div className="full-loader"><div className="spinner" /></div></Layout>;

  return (
    <Layout>
      <h1 className="page-title">Dashboard</h1>

      {user.role === 'student' ? (
        <>
          <div className="stat-grid">
            <div className="stat-card glass">
              <span className="stat-label">Enrolled Courses</span>
              <span className="stat-value">{data.enrolledCoursesCount}</span>
            </div>
            <div className="stat-card glass">
              <span className="stat-label">Pending Assignments</span>
              <span className="stat-value">{data.pendingAssignments}</span>
            </div>
            <div className="stat-card glass">
              <span className="stat-label">Submitted Assignments</span>
              <span className="stat-value">{data.submittedAssignments}</span>
            </div>
            <div className="stat-card glass">
              <span className="stat-label">Graded</span>
              <span className="stat-value">{data.gradedCount}</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card glass">
              <span className="stat-label">Courses Taught</span>
              <span className="stat-value">{data.totalCoursesTaught}</span>
            </div>
            <div className="stat-card glass">
              <span className="stat-label">Students Enrolled</span>
              <span className="stat-value">{data.totalStudentsEnrolled}</span>
            </div>
            <div className="stat-card glass">
              <span className="stat-label">Assignments Created</span>
              <span className="stat-value">{data.totalAssignmentsCreated}</span>
            </div>
          </div>

          <Reveal>
            <div className="panel glass">
              <h2>Recent Submissions</h2>
              {data.recentSubmissions.length === 0 ? (
                <div className="empty-state">No submissions yet.</div>
              ) : (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr><th>Student</th><th>Assignment</th><th>Status</th><th>Submitted</th></tr>
                    </thead>
                    <tbody>
                      {data.recentSubmissions.map((s) => (
                        <tr key={s._id}>
                          <td>{s.student.name}</td>
                          <td>{s.assignment.title}</td>
                          <td className={s.status === 'graded' ? 'positive' : 'negative'}>{s.status}</td>
                          <td>{new Date(s.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Reveal>
        </>
      )}
    </Layout>
  );
};

export default Dashboard;
