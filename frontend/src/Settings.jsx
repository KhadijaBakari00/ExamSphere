import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"
import { useTheme } from './ThemeContext'
import UserAvatar from "./UserAvatar"
import ProfilePictureUpload from "./ProfilePictureUpload"
import { setProfilePictureUrl, clearSessionPreservingOnboarding } from "./profileUtils"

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
          <Link
            key={item.label}
            to={item.path}
            className={`es-nav-item${active === item.label ? " active" : ""}`}
            onClick={() => setActive(item.label)}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </Link>
        ))}
        <div className="es-nav-label">Account</div>
        {accountItems.map(item => (
          <Link
            key={item.label}
            to={item.path}
            className={`es-nav-item${active === item.label ? " active" : ""}`}
            onClick={() => setActive(item.label)}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="es-sidebar-bottom">
        <div className="es-user-chip">
          <UserAvatar name={firstName} />
          <div style={{ minWidth: 0 }}>
            <div className="es-user-name">{firstName}</div>
            <div className="es-user-role">Student</div>
          </div>
        </div>
        <button
          className="es-nav-item logout"
          onClick={() => { clearSessionPreservingOnboarding(); navigate("/login") }}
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
  const [message, setMessage] = useState({ text: '', type: '' })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [photoUrl, setPhotoUrl] = useState('')
  const { dark, toggleDark } = useTheme()

  useEffect(() => {
    if (!studentId) return
    fetch(`${BASE}/student/get_student_profile.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.student?.profile_picture_url) {
          setPhotoUrl(d.student.profile_picture_url)
          setProfilePictureUrl(d.student.profile_picture_url)
        }
      })
      .catch(() => {})
  }, [studentId])

  const handleChangePassword = async () => {
    const e = {}
    if (!pw.current) e.current = 'Current password required'
    if (!pw.newPw || pw.newPw.length < 6) e.newPw = 'Min 6 characters'
    if (pw.newPw !== pw.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    setMessage({ text: '', type: '' })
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
        setMessage({ text: 'Password updated successfully.', type: 'success' })
        setPw({ current: '', newPw: '', confirm: '' })
        setErrors({})
      } else {
        setMessage({ text: data.message || 'Failed to update password.', type: 'error' })
      }
    } catch (err) {
      setMessage({ text: 'Server error. Please try again later.', type: 'error' })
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
            <UserAvatar name={studentName} className="es-avatar" />
          </header>
          <div className="es-content">
            <h1 className="es-page-title">Settings</h1>
            <p className="es-page-sub">Manage your account security and preferences.</p>

            <div className="neumorph-card" style={{ maxWidth: 500, marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, marginBottom: 16 }}>
                Profile Picture
              </h3>
              <ProfilePictureUpload
                role="student"
                userId={studentId}
                currentUrl={photoUrl}
                initials={studentName[0]?.toUpperCase() || 'S'}
                size={72}
                onUploaded={(url) => setPhotoUrl(url)}
              />
            </div>

            <div className="neumorph-card" style={{ maxWidth: 500 }}>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, marginBottom: 20 }}>
                Change Password
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={pw.current}
                    onChange={e => setPw({ ...pw, current: e.target.value })}
                    className="neumorph-input"
                  />
                  {errors.current && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>{errors.current}</p>}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="New Password (min 6 characters)"
                    value={pw.newPw}
                    onChange={e => setPw({ ...pw, newPw: e.target.value })}
                    className="neumorph-input"
                  />
                  {errors.newPw && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>{errors.newPw}</p>}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={pw.confirm}
                    onChange={e => setPw({ ...pw, confirm: e.target.value })}
                    className="neumorph-input"
                  />
                  {errors.confirm && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>{errors.confirm}</p>}
                </div>
                <button
                  className="neumorph-btn"
                  onClick={handleChangePassword}
                  disabled={saving}
                  style={{ alignSelf: 'flex-start' }}
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
                {message.text && (
                  <p style={{ fontSize: 13, color: message.type === 'success' ? '#10b981' : '#ef4444' }}>
                    {message.text}
                  </p>
                )}
              </div>
            </div>

            <div className="neumorph-card" style={{ maxWidth: 500, marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>
                    {dark ? 'Dark Mode' : 'Light Mode'}
                  </span>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {dark ? 'Switch to light mode' : 'Switch to dark mode'}
                  </p>
                </div>
                <div
                  onClick={toggleDark}
                  style={{
                    width: 50,
                    height: 26,
                    borderRadius: 13,
                    background: dark ? 'var(--accent)' : '#cbd5e1',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.3s ease',
                    flexShrink: 0,
                  }}
                >
                  <div style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: 'white',
                    position: 'absolute',
                    top: 2,
                    left: dark ? 26 : 2,
                    transition: 'left 0.3s ease',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                  }}>
                    {dark
                      ? <Icon.Moon style={{ width: 12, height: 12, stroke: '#1e293b', fill: 'none', strokeWidth: 2 }} />
                      : <Icon.Sun style={{ width: 12, height: 12, stroke: '#f59e0b', fill: 'none', strokeWidth: 2 }} />
                    }
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}