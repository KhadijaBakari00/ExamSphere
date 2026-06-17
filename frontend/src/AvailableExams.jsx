import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"
import { clearSessionPreservingOnboarding } from './profileUtils'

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
        <button className="es-nav-item logout" onClick={() => { clearSessionPreservingOnboarding(); navigate("/login") }}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

function Header({ search, setSearch, studentName }) {
  return (
    <header className="es-header">
      <span className="es-header-title">Available Exams</span>
      <div className="es-search">
        <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search by title or subject..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="es-avatar" title={studentName}>
        {(studentName || "?")[0]}
      </div>
    </header>
  )
}

export default function AvailableExams() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("Available Exams")
  const [search, setSearch] = useState("")
  const [subjectFilter, setSubjectFilter] = useState("All")
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const studentId = localStorage.getItem("user_id")
  const studentName = localStorage.getItem("first_name") || "Student"

  useEffect(() => {
    fetch(`${BASE}/get_exams.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(data => setExams(Array.isArray(data) ? data : []))
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [studentId])

  const subjects = ["All", ...new Set(exams.map(e => e.subject).filter(Boolean))]

  const filtered = exams.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      (e.subject || "").toLowerCase().includes(search.toLowerCase())
    const matchSubject = subjectFilter === "All" || e.subject === subjectFilter
    return matchSearch && matchSubject
  })

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar active={activeNav} setActive={setActiveNav} navigate={navigate} />
        <div className="es-main">
          <Header search={search} setSearch={setSearch} studentName={studentName} />
          <div className="es-content">
            <div>
              <h1 className="es-page-title">Available Exams</h1>
              <p className="es-page-sub">Select an exam to begin. Only one attempt allowed.</p>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {subjects.map(sub => (
                <button
                  key={sub}
                  onClick={() => setSubjectFilter(sub)}
                  className={`${subjectFilter === sub ? 'es-btn-start' : ''}`}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    border: subjectFilter === sub ? 'none' : '1px solid var(--border)',
                    background: subjectFilter === sub ? 'var(--accent)' : 'var(--bg-card)',
                    color: subjectFilter === sub ? 'white' : 'var(--text-muted)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {sub}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="es-loading"><div className="es-spinner" /> Loading exams</div>
            ) : filtered.length === 0 ? (
              <div className="es-empty" style={{ padding: 40 }}>No available exams at the moment.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                {filtered.map(exam => (
                  <div key={exam.exam_id} className="neumorph-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="es-exam-name" style={{ fontSize: 16 }}>{exam.title}</span>
                      <span className="es-subject-badge" style={{
                        color: '#1d4ed8', background: 'rgba(29,78,216,0.08)',
                        fontSize: 11, padding: '2px 10px', borderRadius: 12
                      }}>
                        {exam.subject || "General"}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-sub)' }}>
                      <span>{exam.date}</span>
                      <span>{exam.time}</span>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <button
                        className="neumorph-btn"
                        onClick={() => navigate(`/exam/${exam.exam_id}`)}
                        style={{ width: '100%' }}
                      >
                        Start Exam
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
