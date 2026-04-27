import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Login           from './Login'
import Signup          from './Signup'
import StudentDashboard from './StudentDashboard'
import Admin           from './Admin/Admin'
import AdminDashboard  from './Admin/AdminDashboard'
import CreateQuestion  from './CreateQuestion'
import ExamLanding     from './ExamLanding'
import ExamSession     from './ExamSession'
import ExamComplete    from './ExamComplete'
import TeacherDashboard from './TeacherDashboard'
// Uncomment as teammates finish these:
// import AvailableExams from './AvailableExams'
// import Myresults      from './Myresults'
// import Schedule       from './Schedule'
// import Profile        from './Profile'
// import Settings       from './Settings'

function App() {
  return (
    <Routes>
      {/* ── Auth ── */}
      <Route path="/"       element={<Login />} />
      <Route path="/login"  element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ── Student ── */}
      <Route path="/dashboard"            element={<StudentDashboard />} />
      <Route path="/exam/:examId"         element={<ExamLanding />} />
      <Route path="/exam/:examId/session" element={<ExamSession />} />
      <Route path="/exam/:examId/complete" element={<ExamComplete />} />
      {/* <Route path="/exams"    element={<AvailableExams />} /> */}
      {/* <Route path="/results"  element={<Myresults />} /> */}
      {/* <Route path="/schedule" element={<Schedule />} /> */}
      {/* <Route path="/profile"  element={<Profile />} /> */}
      {/* <Route path="/settings" element={<Settings />} /> */}

      {/* ── Teacher ── */}
      <Route path="/teacher/dashboard"       element={<TeacherDashboard />} />
      <Route path="/teacher/create-question" element={<CreateQuestion />} />

      {/* ── Admin ── */}
      <Route path="/admin" element={<Admin />}>
        <Route index          element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
