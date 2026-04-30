import { useState, useEffect } from "react"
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

export default function Schedule() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("Schedule")
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const studentId = localStorage.getItem("user_id")
  const studentName = localStorage.getItem("first_name") || "Student"

  useEffect(() => {
    fetch(`${BASE}/get_exams.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(d => setExams(Array.isArray(d) ? d : []))
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [studentId])

  const grouped = exams.reduce((acc, exam) => {
    const date = exam.date
    if (!acc[date]) acc[date] = []
    acc[date].push(exam)
    return acc
  }, {})

  const dates = Object.keys(grouped).sort((a,b) => new Date(a) - new Date(b))

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar active={activeNav} setActive={setActiveNav} navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Exam Schedule</span>
            <div className="es-avatar">{studentName[0]}</div>
          </header>
          <div className="es-content">
            <h1 className="es-page-title">Upcoming Exams</h1>
            <p className="es-page-sub">All your scheduled exams in order.</p>

            {loading ? (
              <div className="es-loading"><div className="es-spinner" /></div>
            ) : dates.length === 0 ? (
              <div className="es-empty">No upcoming exams.</div>
            ) : (
              dates.map(date => (
                <div key={date} style={{ marginBottom: 24 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 12, fontFamily: "'Outfit', sans-serif" }}>
                    {date}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {grouped[date].map(exam => (
                      <div key={exam.exam_id} className="neumorph-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{exam.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {exam.subject} · {exam.time} · {exam.duration_minutes} min
                          </div>
                        </div>
                        <button className="neumorph-btn" onClick={() => navigate(`/exam/${exam.exam_id}`)}>
                          Start
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
