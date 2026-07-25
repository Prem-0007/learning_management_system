# EduSphere — Learning Management System (MERN + JWT)

## Features (per project brief)
- **Authentication & Authorization**: Register (student/teacher), Login, JWT-based sessions, protected routes, role-based access control
- **Course Management & Enrollment**: Teachers create/edit/delete courses; students browse, search, filter, and enroll
- **Assignment Management & Submission**: Teachers create/edit/delete assignments with due dates; students upload submission files and track status
- **Grading & Feedback**: Teachers view submissions, assign grades, provide written feedback; students see grades/feedback on their dashboard
- **Dashboards**: Student (enrolled courses, pending/submitted assignments, graded count) and Teacher (courses taught, students enrolled, assignments created, recent submissions)
- **File Uploads & Search**: Course material uploads, assignment submission uploads, search/filter/sort/pagination on course listing

## Tech Stack
- Frontend: React 18, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB (Mongoose)
- Auth: JWT (jsonwebtoken + bcryptjs) — matches the brief's "JWT Token Issued" requirement
- File handling: Multer (in-memory), files stored as base64 in MongoDB (no external storage service needed)
- Styling: Custom CSS — glassmorphism, dark/light theme toggle, scroll animations, teal/violet/amber palette

## Folder Structure
```
lms/
├── backend/
│   ├── config/db.js
│   ├── models/          User, Course, Enrollment, Assignment, Submission
│   ├── controllers/     auth, course, assignment, submission, dashboard
│   ├── routes/
│   ├── middleware/       auth (JWT + role check), upload (multer), errorHandler
│   └── server.js
└── frontend/
    └── src/
        ├── pages/         Login, Register, CourseListing, CourseDetails,
        │                  CreateCourse (also edit), CreateAssignment (also edit),
        │                  AssignmentDetails, MyCourses, Dashboard, MyGrades
        ├── components/    Layout, ProtectedRoute, CourseCard, Reveal
        ├── context/       AuthContext (JWT), ThemeContext
        ├── hooks/         useScrollReveal
        ├── api/axios.js   attaches JWT from localStorage
        └── index.css
```

## Backend setup
```
cd backend
npm install
cp .env.example .env
```
Fill in `MONGO_URI` and `JWT_SECRET` (any random string) in `.env`.
```
npm run dev
```

## Frontend setup
```
cd frontend
npm install
cp .env.example .env
```
Fill in `VITE_API_URL` (your backend URL + `/api`).
```
npm run dev
```

## How the roles work
- Register screen has a Student/Teacher toggle — this sets the `role` field permanently on that account
- Teachers see: Create Course, Create Assignment, grading tools, Teacher Dashboard
- Students see: Enroll button, submission upload, My Grades, Student Dashboard
- All role checks are enforced server-side in `middleware/auth.js` (`requireRole`), not just hidden in the UI

## Data flow / business rules
- A course must exist before assignments can be created for it
- A student can only have one active submission per assignment (resubmitting overwrites the same record and resets grading status)
- Only the course's original instructor can edit/delete that course, its assignments, or grade its submissions — enforced in controllers, not just the UI
- Deleting a course cascades: removes its assignments, submissions, and enrollments too

## Deploy
Same pattern as previous projects: Vercel (frontend) + Render (backend) + MongoDB Atlas (database).
`vercel.json` is included for SPA routing. Set `CLIENT_URL` on Render and `VITE_API_URL` on Vercel to match your deployed URLs.

Note: file uploads (materials, submissions) are stored as base64 inside MongoDB documents, not on disk — this avoids losing files when Render's free tier restarts, but keep individual files under ~5MB (enforced by Multer's `fileSize` limit) since MongoDB documents have a 16MB cap.
