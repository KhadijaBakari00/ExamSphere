import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Login            from './Login'
import Signup           from './Signup'
import ForgotPassword   from './ForgotPassword'
import ResetPassword    from './ResetPassword'
import StudentDashboard from './StudentDashboard'
import Admin            from './Admin/Admin'
import AdminDashboard   from './Admin/AdminDashboard'
import AdminUser        from './Admin/AdminUser'
import AdminExams       from './Admin/AdminExams'
import AdminResults     from './Admin/AdminResults'
import AdminSettings    from './Admin/AdminSettings'
import ExamLanding      from './ExamLanding'
import ExamSession      from './ExamSession'
import ExamComplete     from './ExamComplete'
import TeacherDashboard from './TeacherDashboard'
import CreateExam       from './CreateExam'
import ManageExams      from './ManageExams'
import Results          from './Results'
import Students         from './Students'
import QuestionBank     from './QuestionBank'
import Profile          from './Profile'
import AvailableExams   from './AvailableExams'
import MyResults        from './MyResults'
import Schedule         from './Schedule'
import Settings         from './Settings'
import StudentProfile   from './StudentProfile'

import { Onboarding, HelpBot } from './GlobalTools'
import { ThemeProvider } from './ThemeContext'

function App() {
  const location = useLocation()
  const role = localStorage.getItem('user_role')
  const isLoggedIn = !!localStorage.getItem('user_id')

  // Show onboarding & help bot only for logged-in students, and NOT on exam pages
  const showStudentTools = isLoggedIn && role === 'student' && !location.pathname.startsWith('/exam')

  return (
    <ThemeProvider>
      {showStudentTools && (
        <>
          <Onboarding role={role} />
          <HelpBot />
        </>
      )}
      
      <Routes>
        {/* ── Auth ── */}
        <Route path="/"              element={<Login />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/signup"        element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password"  element={<ResetPassword />} />

        {/* ── Student ── */}
        <Route path="/dashboard"               element={<StudentDashboard />} />
        <Route path="/exams"                   element={<AvailableExams />} />
        <Route path="/results"                 element={<MyResults />} />
        <Route path="/schedule"                element={<Schedule />} />
        <Route path="/settings"                element={<Settings />} />
        <Route path="/profile"                 element={<StudentProfile />} />
        <Route path="/exam/:examId"            element={<ExamLanding />} />
        <Route path="/exam/:examId/session"    element={<ExamSession />} />
        <Route path="/exam/:examId/complete"   element={<ExamComplete />} />

        {/* ── Teacher ── */}
        <Route path="/teacher/dashboard"       element={<TeacherDashboard />} />
        <Route path="/teacher/create-exam"     element={<CreateExam />} />
        <Route path="/teacher/edit-exam/:examId" element={<CreateExam />} />
        <Route path="/teacher/manage-exams"    element={<ManageExams />} />
        <Route path="/teacher/questions"       element={<QuestionBank />} />
        <Route path="/teacher/students"        element={<Students />} />
        <Route path="/teacher/results"         element={<Results />} />
        <Route path="/teacher/profile"         element={<Profile />} />

        {/* ── Admin ── */}
        <Route path="/admin" element={<Admin />}>
          <Route index            element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users"     element={<AdminUser />} />
          <Route path="exams"     element={<AdminExams />} />
          <Route path="results"   element={<AdminResults />} />
          <Route path="settings"  element={<AdminSettings />} />
        </Route>
      </Routes>
    </ThemeProvider>
  )
}

export default App