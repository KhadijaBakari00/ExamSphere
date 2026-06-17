import { NavLink, useNavigate } from 'react-router-dom'
import { Icon } from '../Icons'
import UserAvatar from '../UserAvatar'
import { clearSessionPreservingOnboarding } from '../profileUtils'

function Adminnavbar() {
  const navigate = useNavigate()
  const firstName = localStorage.getItem('first_name') || 'Admin'

  const handleLogout = () => {
    clearSessionPreservingOnboarding()
    navigate('/login')
  }

  const navItems = [
    { label: 'Dashboard', path: '/admin',         NavIcon: Icon.Dashboard, end: true },
    { label: 'Users',     path: '/admin/users',   NavIcon: Icon.Students },
    { label: 'Exams',     path: '/admin/exams',   NavIcon: Icon.Exam },
    { label: 'Results',   path: '/admin/results', NavIcon: Icon.Results },
    { label: 'Settings',  path: '/admin/settings', NavIcon: Icon.Settings },
  ]

  return (
    <aside className="es-sidebar">
      <div className="es-logo">
        <div className="es-logo-mark"><Icon.ExamSphere /></div>
        <span className="es-logo-name">Exam<span>Sphere</span></span>
      </div>
      <nav className="es-nav">
        <div className="es-nav-label">Main</div>
        {navItems.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            end={item.end}
            className={({ isActive }) => `es-nav-item${isActive ? ' active' : ''}`}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="es-sidebar-bottom">
        <div className="es-user-chip">
          <UserAvatar name={firstName} />
          <div style={{ minWidth: 0 }}>
            <div className="es-user-name">{firstName}</div>
            <div className="es-user-role">Admin</div>
          </div>
        </div>
        <button className="es-nav-item logout" onClick={handleLogout}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

export default Adminnavbar
