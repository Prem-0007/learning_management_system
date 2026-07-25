import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = [
    { to: '/', label: 'Courses' },
    { to: '/my-courses', label: user?.role === 'teacher' ? 'My Courses' : 'My Learning' },
    { to: '/dashboard', label: 'Dashboard' },
    ...(user?.role === 'teacher' ? [{ to: '/create-course', label: 'Create Course' }] : [{ to: '/my-grades', label: 'My Grades' }])
  ];

  return (
    <div className="app-shell">
      <header className="topnav glass">
        <NavLink to="/" className="brand">EduSphere</NavLink>
        <nav className="nav-links">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-right">
          <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <span className="role-chip">{user?.role}</span>
          <span className="user-chip">{user?.name}</span>
          <button className="secondary logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
};

export default Layout;
