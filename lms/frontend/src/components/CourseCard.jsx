import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
  return (
    <Link to={`/courses/${course._id}`} className="course-card glass">
      <div
        className="course-card-image"
        style={course.thumbnailUrl ? { backgroundImage: `url(${course.thumbnailUrl})` } : {}}
      >
        {!course.thumbnailUrl && <span className="course-card-placeholder">{course.title.charAt(0)}</span>}
        <span className="course-category-badge">{course.category}</span>
      </div>
      <div className="course-card-body">
        <h3>{course.title}</h3>
        <p className="course-meta">{course.description?.slice(0, 80)}{course.description?.length > 80 ? '...' : ''}</p>
        <p className="course-meta instructor-line">By {course.instructor?.name || 'Unknown'}</p>
      </div>
    </Link>
  );
};

export default CourseCard;
