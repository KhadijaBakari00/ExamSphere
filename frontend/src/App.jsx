import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import StudentDashboard from './StudentDashboard';
// import AvailableExams from './AvailableExams';
// import Myresults from './Myresults';
// import Schedule from './Schedule';
// import Profile from './Profile';
// import Settings from './Settings';
import Admin from './Admin/Admin';
import AdminDashboard from './Admin/AdminDashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<StudentDashboard />} />
      {/* <Route path="/exams" element={<AvailableExams />} />
      <Route path="/results" element={<Myresults />} />
      <Route path="/schedule" element={<Schedule />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<Settings />} /> */}
      <Route path="/admin" element={<Admin />}>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}

export default App;