import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"

const BASE = "http://localhost/ExamSphere/backend"

function Sidebar({ active, setActive, navigate }) {
  const firstName = localStorage.getItem("first_name") || "Student"
  const mainItems = [
    { label: "Dashboard", path: "/dashboard", NavIcon: Icon.Dashboard },
    { label: "Available Exams", path: "/exams", NavIcon: Icon.Exam },
    { label: "My Results", path: "/results", NavIcon: Icon.Results },
    { label: "Schedule", path: "/schedule", NavIcon: Icon.Schedule },
  ]
  const accountItems = [
    { label: "Profile", path: "/profile", NavIcon: Icon.Profile },
    { label: "Settings", path: "/settings", NavIcon: Icon.Settings },
  ]
  return (
    <aside className="es-sidebar">
      <div className="es-logo">
        <div className="es-logo-mark"><Icon.ExamSphere /></div>
        <span className="es-logo-name">Exam<span>Sphere</span></span>
      </div>
      <nav className="es-nav">
        <div className="es-nav-label">Main</div>
        {mainItems.map(item => (
          <button
            key={item.label}
            onClick={() => { setActive(item.label); navigate(item.path) }}
            className={`es-nav-item${active === item.label ? " active" : ""}`}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </button>
        ))}
        <div className="es-nav-label">Account</div>
        {accountItems.map(item => (
          <button
            key={item.label}
            onClick={() => { setActive(item.label); navigate(item.path) }}
            className={`es-nav-item${active === item.label ? " active" : ""}`}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="es-sidebar-bottom">
        <div className="es-user-chip">
          <div className="es-user-avatar">{firstName[0]}</div>
          <div style={{ minWidth: 0 }}>
            <div className="es-user-name">{firstName}</div>
            <div className="es-user-role">Student</div>
          </div>
        </div>
        <button
          className="es-nav-item logout"
          onClick={() => { localStorage.clear(); navigate("/login") }}
        >
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("Settings")
  const studentId = localStorage.getItem("user_id")
  const studentName = localStorage.getItem("first_name") || "Student"
  const [pw, setPw] = useState({ current: '', newPw: '', confirm: '' })
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChangePassword = async () => {
    const e = {}
    if (!pw.current) e.current = 'Current password required'
    if (!pw.newPw || pw.newPw.length < 6) e.newPw = 'Min 6 characters'
    if (pw.newPw !== pw.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`${BASE}/student/change_password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: parseInt(studentId),
          current_password: pw.current,
          new_password: pw.newPw,
          confirm_password: pw.confirm
        })
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Password updated.')
        setPw({ current: '', newPw: '', confirm: '' })
      } else {
        setMessage(data.message || 'Failed')
      }
    } catch {
      setMessage('Server error.')
    }
    setSaving(false)
  }

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar active={activeNav} setActive={setActiveNav} navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Settings</span>
            <div className="es-avatar">{studentName[0]}</div>
          </header>
          <div className="es-content">
            <h1 className="es-page-title">Settings</h1>
            <p className="es-page-sub">Manage your account security.</p>

            <div className="neumorph-card" style={{ maxWidth: 500 }}>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, marginBottom: 20 }}>Change Password</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {['current', 'newPw', 'confirm'].map((field) => (
                  <div key={field}>
                    <input
                      type="password"
                      placeholder={field === 'current' ? 'Current Password' : field === 'newPw' ? 'New Password' : 'Confirm New Password'}
                      value={pw[field]}
                      onChange={e => setPw({ ...pw, [field]: e.target.value })}
                      className="neumorph-input"
                    />
                    {errors[field] && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>{errors[field]}</p>}
                  </div>
                ))}
                <button className="neumorph-btn" onClick={handleChangePassword} disabled={saving} style={{ alignSelf: 'flex-start' }}>
                  {saving ? 'Saving...' : 'Update Password'}
                </button>
                {message && <p style={{ fontSize: 13, color: message.includes('success') ? '#10b981' : '#ef4444' }}>{message}</p>}
              </div>
            </div>

            <div className="neumorph-card" style={{ maxWidth: 500, marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>Dark Mode</span>
                <div style={{
                  width: 50, height: 26, borderRadius: 13, background: '#ccc',
                  position: 'relative', cursor: 'not-allowed', opacity: 0.6
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', background: 'white',
                    position: 'absolute', top: 2, left: 2,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }} />
                </div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Coming soon.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
