import { Routes, Route } from 'react-router-dom'
import RoleSelection from './RoleSelection'
import Login from './Login'
import Signup from './Signup'
import Admin from './Admin/Admin'
import AdminDashboard from './Admin/AdminDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} /> 
      <Route path="/select_role" element={<RoleSelection />} />
      
      <Route path="/admin" element={<Admin />}>
        <Route index element={<AdminDashboard />} />
      </Route>

    </Routes>
  )
}

export default App