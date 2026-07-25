import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import Reveal from '../components/Reveal';

const CATEGORIES = ['All', 'Programming', 'Design', 'Business', 'Science', 'Mathematics', 'Language', 'Other'];

const CourseListing = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadCourses = async () => {
    setLoading(true);
    const params = { page, limit: 9 };
    if (search) params.search = search;
    if (category !== 'All') params.category = category;
    if (sort !== 'newest') params.sort = sort;
    const { data } = await api.get('/courses', { params });
    setCourses(data.courses);
    setPages(data.pages || 1);
    setLoading(false);
  };

  useEffect(() => {
    loadCourses();
  }, [category, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadCourses();
  };

  return (
    <Layout>
      <h1 className="page-title">Explore Courses</h1>

      <form className="filter-bar glass" onSubmit={handleSearchSubmit}>
        <input
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A-Z</option>
        </select>
        <button type="submit">Search</button>
      </form>

      {loading ? (
        <div className="empty-state">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="empty-state glass">No courses match your filters.</div>
      ) : (
        <>
          <div className="course-grid">
            {courses.map((c, i) => (
              <Reveal key={c._id} delay={Math.min(i * 40, 300)}>
                <CourseCard course={c} />
              </Reveal>
            ))}
          </div>

          {pages > 1 && (
            <div className="pagination">
              <button className="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <span>Page {page} of {pages}</span>
              <button className="secondary" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default CourseListing;
