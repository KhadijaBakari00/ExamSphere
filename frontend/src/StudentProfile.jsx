import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"
import { clearSessionPreservingOnboarding } from './profileUtils'
import UserAvatar from "./UserAvatar"
import ProfilePictureUpload from "./ProfilePictureUpload"
import { setProfilePictureUrl } from "./profileUtils"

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

export default function StudentProfile() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("Profile")
  const studentId = localStorage.getItem("user_id")
  const studentName = localStorage.getItem("first_name") || "Student"
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetch(`${BASE}/student/get_student_profile.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setProfile(d)
          if (d.student?.profile_picture_url) {
            setProfilePictureUrl(d.student.profile_picture_url)
          }
        }
      })
      .finally(() => setLoading(false))

    fetch(`${BASE}/get_results.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(d => setHistory(Array.isArray(d) ? d.slice(0, 3) : []))
  }, [studentId])

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar active={activeNav} setActive={setActiveNav} navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Profile</span>
            <UserAvatar name={studentName} className="es-avatar" />
          </header>
          <div className="es-content">
            <h1 className="es-page-title">Student Profile</h1>
            <p className="es-page-sub">Your personal information and exam summary.</p>

            {loading ? (
              <div className="es-loading"><div className="es-spinner" /></div>
            ) : profile ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div className="neumorph-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
                    <ProfilePictureUpload
                      role="student"
                      userId={studentId}
                      currentUrl={profile.student.profile_picture_url || ''}
                      initials={`${profile.student.first_name[0]}${profile.student.last_name[0]}`}
                      size={64}
                    />
                    <div>
                      <h2 style={{ fontFamily: "'Outfit'", fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
                        {profile.student.first_name} {profile.student.last_name}
                      </h2>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Student</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Row label="Student Number" value={profile.student.student_number} mono />
                    <Row label="Email" value={profile.student.email} />
                    <Row label="Member since" value={new Date(profile.student.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} />
                  </div>
                </div>

                <div className="neumorph-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div>
                    <h3 style={{ fontFamily: "'Outfit'", fontSize: 16, marginBottom: 10 }}>Stats</h3>
                    <div style={{ display: 'flex', gap: 20 }}>
                      <Stat label="Exams Taken" value={profile.total_exams_taken} />
                      <Stat label="Avg Score" value={`${profile.average_score}%`} />
                    </div>
                  </div>
                  <div>
                    <h3 style={{ fontFamily: "'Outfit'", fontSize: 16, marginBottom: 10 }}>Recent Results</h3>
                    {history.length === 0 ? (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No exams taken yet.</p>
                    ) : (
                      history.map((h, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                          <span>{h.name}</span>
                          <span style={{ fontWeight: 600, color: h.score >= 60 ? '#10b981' : '#ef4444' }}>{h.score}%</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="es-empty">Could not load profile.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontSize: 13, fontWeight: 600, color: 'var(--text)',
        fontFamily: mono ? 'monospace' : 'inherit',
        background: mono ? 'var(--bg)' : 'transparent',
        padding: mono ? '4px 8px' : 0,
        borderRadius: mono ? 6 : 0
      }}>{value}</span>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div style={{ textAlign: 'center', flex: 1 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', fontFamily: "'Outfit'" }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  )
}
