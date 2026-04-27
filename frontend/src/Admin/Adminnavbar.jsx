import { NavLink } from 'react-router-dom'

function Adminnavbar() {
  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen p-4">
     <p className="font-bold mb-2">ExamSphere</p>
      <h2 className="text-xl font-bold mb-6">ADMIN</h2>
      <nav>
        <ul className="space-y-2">
          <li>
            <NavLink 
              to="/admin" 
              className={({ isActive }) => 
                `block px-4 py-2 rounded hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
              }
            >
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/admin/users" 
              className={({ isActive }) => 
                `block px-4 py-2 rounded hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
              }
            >
              Users
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/admin/exams" 
              className={({ isActive }) => 
                `block px-4 py-2 rounded hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
              }
            >
              Exams
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/admin/results" 
              className={({ isActive }) => 
                `block px-4 py-2 rounded hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
              }
            >
              Results
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/admin/settings" 
              className={({ isActive }) => 
                `block px-4 py-2 rounded hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
              }
            >
              Settings
            </NavLink>
          </li>
          <li className="pt-4 mt-4 border-t border-gray-700">
            <NavLink 
              to="/logout" 
              className="block px-4 py-2 rounded hover:bg-gray-700"
            >
              Logout
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  )
}

export default Adminnavbar