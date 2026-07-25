import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseListing from './pages/CourseListing';
import CourseDetails from './pages/CourseDetails';
import CreateCourse from './pages/CreateCourse';
import CreateAssignment from './pages/CreateAssignment';
import AssignmentDetails from './pages/AssignmentDetails';
import MyCourses from './pages/MyCourses';
import Dashboard from './pages/Dashboard';
import MyGrades from './pages/MyGrades';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<ProtectedRoute><CourseListing /></ProtectedRoute>} />
      <Route path="/courses/:id" element={<ProtectedRoute><CourseDetails /></ProtectedRoute>} />
      <Route path="/my-courses" element={<ProtectedRoute><MyCourses /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/my-grades" element={<ProtectedRoute role="student"><MyGrades /></ProtectedRoute>} />
      <Route path="/create-course" element={<ProtectedRoute role="teacher"><CreateCourse /></ProtectedRoute>} />
      <Route path="/edit-course/:id" element={<ProtectedRoute role="teacher"><CreateCourse /></ProtectedRoute>} />
      <Route path="/create-assignment/:courseId" element={<ProtectedRoute role="teacher"><CreateAssignment /></ProtectedRoute>} />
      <Route path="/edit-assignment/:id" element={<ProtectedRoute role="teacher"><CreateAssignment /></ProtectedRoute>} />
      <Route path="/assignments/:id" element={<ProtectedRoute><AssignmentDetails /></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
