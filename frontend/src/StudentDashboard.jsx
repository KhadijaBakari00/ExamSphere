import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"
import { Onboarding, HelpBot } from "./GlobalTools"

const BASE = "http://localhost/ExamSphere/backend"

function scoreStyle(score) {
  if (score >= 85) return { color: "#10b981", bg: "rgba(16,185,129,0.10)" }
  if (score >= 60) return { color: "#f59e0b", bg: "rgba(245,158,11,0.10)" }
  return { color: "#ef4444", bg: "rgba(239,68,68,0.10)" }
}

function subStyle(subject) {
  const map = {
    mathematics: { color: "#1d4ed8", bg: "rgba(29,78,216,0.08)" },
    physics: { color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
    chemistry: { color: "#059669", bg: "rgba(5,150,105,0.08)" },
    english: { color: "#d97706", bg: "rgba(217,119,6,0.08)" },
    biology: { color: "#dc2626", bg: "rgba(220,38,38,0.08)" },
  }
  const key = (subject || "").toLowerCase()
  return map[key] || { color: "#6b7280", bg: "rgba(107,114,128,0.08)" }
}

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
          <div className="es-user-avatar">{firstName[0]}</div>
          <div style={{ minWidth: 0 }}>
            <div className="es-user-name">{firstName}</div>
            <div className="es-user-role">Student</div>
          </div>
        </div>
        <button
          className="es-nav-item logout"
          onClick={() => {
            // FIX: Preserve the onboarding flag before clearing localStorage
            const onboardingStatus = localStorage.getItem('onboarding_complete')
            localStorage.clear()
            if (onboardingStatus) {
              localStorage.setItem('onboarding_complete', onboardingStatus)
            }
            navigate("/login")
          }}
        >
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

function Header({ search, setSearch, studentName }) {
  const initials = studentName
    ? studentName.split(" ").map(n => n[0]).join("").toUpperCase()
    : "?"
  return (
    <header className="es-header">
      <span className="es-header-title">Student Dashboard</span>
      <div className="es-search">
        <Icon.Search
          style={{
            width: 14,
            height: 14,
            stroke: "var(--text-muted)",
            flexShrink: 0,
            fill: "none",
          }}
        />
        <input
          type="text"
          placeholder="Search exam..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="es-avatar" title={studentName}>
        {initials}
      </div>
    </header>
  )
}

function StatCards({ upcoming, completed, avgScore, loading }) {
  const cards = [
    {
      label: "Upcoming Exams",
      value: upcoming,
      NavIcon: Icon.Upcoming,
      cls: "blue",
      suffix: "",
    },
    {
      label: "Completed Exams",
      value: completed,
      NavIcon: Icon.Completed,
      cls: "green",
      suffix: "",
    },
    {
      label: "Average Score",
      value: avgScore,
      NavIcon: Icon.Score,
      cls: "purple",
      suffix: "%",
    },
  ]
  return (
    <div className="es-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
      {cards.map(c => (
        <div key={c.label} className="es-stat-card">
          <div className={`es-stat-icon ${c.cls}`}>
            <c.NavIcon />
          </div>
          <div>
            <div className="es-stat-label">{c.label}</div>
            <div className="es-stat-value">
              {loading ? "—" : c.value}
              {!loading && c.suffix && <span>{c.suffix}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function AvailableExamsTable({ exams, loading, search, navigate }) {
  const filtered = exams.filter(
    e =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      (e.subject || "").toLowerCase().includes(search.toLowerCase())
  )
  return (
    <div className="es-card">
      <div className="es-card-header">
        <span className="es-card-title">Available Exams</span>
        <button className="es-view-all">View All</button>
      </div>
      {loading ? (
        <div className="es-loading">
          <div className="es-spinner" /> Loading exams
        </div>
      ) : filtered.length === 0 ? (
        <div className="es-empty">No available exams found.</div>
      ) : (
        <table className="es-table">
          <thead>
            <tr>
              <th>Exam Title</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Time</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(exam => (
              <tr key={exam.exam_id}>
                <td className="es-exam-name">{exam.title}</td>
                <td>
                  <span
                    className="es-subject-badge"
                    style={{
                      color: subStyle(exam.subject).color,
                      background: subStyle(exam.subject).bg,
                    }}
                  >
                    {exam.subject || "General"}
                  </span>
                </td>
                <td className="es-date">{exam.date}</td>
                <td className="es-date">{exam.time}</td>
                <td>
                  <button
                    className="es-btn-start"
                    onClick={() => navigate(`/exam/${exam.exam_id}`)}
                  >
                    Start
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function RecentResults({ results, loading }) {
  return (
    <div className="es-card">
      <div className="es-card-header">
        <span className="es-card-title">Recent Results</span>
        <button className="es-view-all">View All</button>
      </div>
      {loading ? (
        <div className="es-loading">
          <div className="es-spinner" />
        </div>
      ) : results.length === 0 ? (
        <div className="es-empty">No results yet.</div>
      ) : (
        results.map((r, i) => {
          const s = scoreStyle(Number(r.score))
          return (
            <div key={i} className="es-result-item">
              <div style={{ flex: 1 }}>
                <div className="es-result-name">{r.name}</div>
                <div className="es-result-date">{r.date}</div>
              </div>
              <span
                className="es-score-badge"
                style={{ color: s.color, background: s.bg }}
              >
                {r.score}%
              </span>
            </div>
          )
        })
      )}
    </div>
  )
}

function AllExamsTable({ exams, loading }) {
  const statusStyle = s =>
    s === "published"
      ? { color: "#10b981", bg: "rgba(16,185,129,0.10)" }
      : { color: "#f59e0b", bg: "rgba(245,158,11,0.10)" }
  return (
    <div className="es-card">
      <div className="es-card-header">
        <span className="es-card-title">All Exams</span>
        <button className="es-view-all">View All</button>
      </div>
      {loading ? (
        <div className="es-loading">
          <div className="es-spinner" /> Loading...
        </div>
      ) : exams.length === 0 ? (
        <div className="es-empty">No exams available at the moment.</div>
      ) : (
        <table className="es-table">
          <thead>
            <tr>
              <th>Exam Title</th>
              <th>Date</th>
              <th>Students</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {exams.map(exam => {
              const s = statusStyle(exam.status)
              return (
                <tr key={exam.exam_id}>
                  <td className="es-exam-name">{exam.title}</td>
                  <td className="es-date">{exam.date}</td>
                  <td className="es-date">{exam.students}</td>
                  <td>
                    <span
                      className="es-status"
                      style={{ color: s.color, background: s.bg }}
                    >
                      {exam.status.charAt(0).toUpperCase() +
                        exam.status.slice(1)}
                    </span>
                  </td>
                  <td>
                    <button className="es-dots">···</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default function StudentDashboard() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("Dashboard")
  const [search, setSearch] = useState("")
  const [upcoming, setUpcoming] = useState(0)
  const [completed, setCompleted] = useState(0)
  const [avgScore, setAvgScore] = useState(0)
  const [statsLoading, setStatsLoading] = useState(true)
  const [availExams, setAvailExams] = useState([])
  const [examsLoading, setExamsLoading] = useState(true)
  const [results, setResults] = useState([])
  const [resLoading, setResLoading] = useState(true)
  const [allExams, setAllExams] = useState([])
  const [allLoading, setAllLoading] = useState(true)

  const studentName = localStorage.getItem("first_name") || "Student"
  const studentId = localStorage.getItem("user_id")    // NEW: get student ID
  const role = localStorage.getItem("user_role") || "student" // Gets role for onboarding

  useEffect(() => {
    const sid = studentId || ''
    fetch(`${BASE}/get_stats.php?student_id=${sid}`)
      .then(r => r.json())
      .then(data => {
        setUpcoming(data.upcoming)
        setCompleted(data.completed)
        setAvgScore(data.avg_score)
      })
      .catch(() => {})
      .finally(() => setStatsLoading(false))

    fetch(`${BASE}/get_exams.php?student_id=${sid}`)
      .then(r => r.json())
      .then(data => setAvailExams(data))
      .catch(() => {})
      .finally(() => setExamsLoading(false))

    fetch(`${BASE}/get_results.php?student_id=${sid}`)
      .then(r => r.json())
      .then(data => setResults(data))
      .catch(() => {})
      .finally(() => setResLoading(false))

    fetch(`${BASE}/get_all_exams.php?student_id=${sid}`)
      .then(r => r.json())
      .then(data => setAllExams(data))
      .catch(() => {})
      .finally(() => setAllLoading(false))
  }, [studentId])

  return (
    <div className="dashboard-app">
      {/* ── Global Tools specific to Student Dashboard ── */}
      <Onboarding role={role} />
      <HelpBot />

      <div className="es-layout">
        <Sidebar active={activeNav} setActive={setActiveNav} navigate={navigate} />
        <div className="es-main">
          <Header search={search} setSearch={setSearch} studentName={studentName} />
          <div className="es-content">
            <StatCards
              upcoming={upcoming}
              completed={completed}
              avgScore={avgScore}
              loading={statsLoading}
            />
            <div className="es-grid" style={{ gridTemplateColumns: "1fr 290px" }}>
              <AvailableExamsTable
                exams={availExams}
                loading={examsLoading}
                search={search}
                navigate={navigate}
              />
              <RecentResults results={results} loading={resLoading} />
            </div>
            <AllExamsTable exams={allExams} loading={allLoading} />
          </div>
        </div>
      </div>
    </div>
  )
}