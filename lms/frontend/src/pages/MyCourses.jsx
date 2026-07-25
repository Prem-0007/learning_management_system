import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';

const MyCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/courses/mine').then(({ data }) => {
      setCourses(data);
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      <h1 className="page-title">{user?.role === 'teacher' ? 'My Courses' : 'My Learning'}</h1>

      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : courses.length === 0 ? (
        <div className="empty-state glass">
          {user?.role === 'teacher' ? (
            <>You haven't created any courses yet. <Link to="/create-course">Create one</Link></>
          ) : (
            <>You haven't enrolled in any courses yet. <Link to="/">Browse courses</Link></>
          )}
        </div>
      ) : (
        <div className="course-grid">
          {courses.map((c, i) => (
            <Reveal key={c._id} delay={i * 50}>
              <CourseCard course={c} />
            </Reveal>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MyCourses;
