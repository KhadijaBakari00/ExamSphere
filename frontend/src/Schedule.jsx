import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"

const BASE = "http://localhost/ExamSphere/backend"

function Sidebar({ active, setActive, navigate }) {
  const firstName = localStorage.getItem("first_name") || "Student"
  const mainItems = [
    { label: "Dashboard",       path: "/dashboard", NavIcon: Icon.Dashboard },
    { label: "Available Exams", path: "/exams",     NavIcon: Icon.Exam },
    { label: "My Results",      path: "/results",   NavIcon: Icon.Results },
    { label: "Schedule",        path: "/schedule",  NavIcon: Icon.Schedule },
  ]
  const accountItems = [
    { label: "Profile",  path: "/profile",  NavIcon: Icon.Profile },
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
          <button key={item.label}
            onClick={() => { setActive(item.label); navigate(item.path) }}
            className={`es-nav-item${active === item.label ? " active" : ""}`}
          >
            <item.NavIcon className="es-nav-icon" />
            {item.label}
          </button>
        ))}
        <div className="es-nav-label">Account</div>
        {accountItems.map(item => (
          <button key={item.label}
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
        <button className="es-nav-item logout"
          onClick={() => { localStorage.clear(); navigate("/login") }}
        >
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

// ── Helpers ──────────────────────────────────────────────────
const MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"]
const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}
function toKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}
function toLocalDateKey(dateStr) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

// ── Main Component ───────────────────────────────────────────
export default function Schedule() {
  const navigate    = useNavigate()
  const [activeNav, setActiveNav] = useState("Schedule")
  const [exams,     setExams]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [selected,  setSelected]  = useState(null)

  const today     = new Date()
  const [viewYear,  setViewYear]  = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const studentId   = localStorage.getItem("user_id")
  const studentName = localStorage.getItem("first_name") || "Student"

  useEffect(() => {
    fetch(`${BASE}/get_exams.php?student_id=${studentId}`)
      .then(r => r.json())
      .then(d => {
        const normalized = Array.isArray(d) ? d.map(exam => ({
          ...exam,
          date: toLocalDateKey(exam.date)
        })) : []
        setExams(normalized)
      })
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [studentId])

  const examMap = exams.reduce((acc, exam) => {
    const key = exam.date
    if (!acc[key]) acc[key] = []
    acc[key].push(exam)
    return acc
  }, {})

  const todayKey      = toKey(today.getFullYear(), today.getMonth(), today.getDate())
  const daysInMonth   = getDaysInMonth(viewYear, viewMonth)
  const firstDay      = getFirstDayOfMonth(viewYear, viewMonth)
  const selectedExams = selected ? (examMap[selected] || []) : []

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
    setSelected(null)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
    setSelected(null)
  }

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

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
            <h1 className="es-page-title">Exam Schedule</h1>
            <p className="es-page-sub">Click a highlighted date to see your exams.</p>

            {loading ? (
              <div className="es-loading"><div className="es-spinner" /></div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>

                {/* ── Calendar ── */}
                <div className="es-card" style={{ padding: 24 }}>

                  {/* Month navigation */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <button onClick={prevMonth} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--text-sub)", fontSize: 20, lineHeight: 1,
                      width: 32, height: 32, borderRadius: 8,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "background 0.15s"
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >‹</button>

                    <span style={{
                      fontFamily: "'Outfit', sans-serif", fontWeight: 700,
                      fontSize: 16, color: "var(--text)"
                    }}>
                      {MONTHS[viewMonth]} {viewYear}
                    </span>

                    <button onClick={nextMonth} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--text-sub)", fontSize: 20, lineHeight: 1,
                      width: 32, height: 32, borderRadius: 8,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "background 0.15s"
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >›</button>
                  </div>

                  {/* Day headers */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 8 }}>
                    {DAYS.map(d => (
                      <div key={d} style={{
                        textAlign: "center", fontSize: 11, fontWeight: 600,
                        color: "var(--text-muted)", padding: "4px 0",
                        textTransform: "uppercase", letterSpacing: "0.5px"
                      }}>{d}</div>
                    ))}
                  </div>

                  {/* Calendar cells */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                    {cells.map((day, idx) => {
                      if (!day) return <div key={`empty-${idx}`} />
                      const key     = toKey(viewYear, viewMonth, day)
                      const hasExam = !!examMap[key]
                      const isToday = key === todayKey
                      const isSel   = key === selected

                      return (
                        <div key={key}
                          onClick={() => hasExam && setSelected(isSel ? null : key)}
                          style={{
                            position: "relative",
                            aspectRatio: "1",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 8,
                            cursor: hasExam ? "pointer" : "default",
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: 13,
                            fontWeight: isToday ? 700 : 400,
                            color: isSel   ? "#fff"
                                 : isToday ? "var(--accent)"
                                 : "var(--text)",
                            background: isSel   ? "var(--accent)"
                                      : isToday ? "var(--accent-soft)"
                                      : hasExam ? "var(--accent-mid)"
                                      : "transparent",
                            border: isToday && !isSel
                                      ? "1.5px solid var(--accent)"
                                      : "1.5px solid transparent",
                            transition: "all 0.15s",
                          }}
                        >
                          {day}
                          {hasExam && (
                            <div style={{
                              width: 5, height: 5, borderRadius: "50%",
                              background: isSel ? "rgba(255,255,255,0.8)" : "var(--accent)",
                              position: "absolute",
                              bottom: 4,
                            }} />
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Legend */}
                  <div style={{ display: "flex", gap: 16, marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--text-muted)" }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent-mid)" }} />
                      Has exam
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--text-muted)" }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent-soft)", border: "1.5px solid var(--accent)" }} />
                      Today
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--text-muted)" }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent)" }} />
                      Selected
                    </div>
                  </div>
                </div>

                {/* ── Side Panel ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                  {/* Total count card */}
                  <div className="es-card" style={{ padding: 20 }}>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                      Total Scheduled
                    </div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 700, color: "var(--text)" }}>
                      {exams.length}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                      exams across {Object.keys(examMap).length} date{Object.keys(examMap).length !== 1 ? "s" : ""}
                    </div>
                  </div>

                  {/* Selected date exams */}
                  <div className="es-card" style={{ overflow: "hidden" }}>
                    <div className="es-card-header">
                      <span className="es-card-title">
                        {selected
                          ? new Date(selected + "T00:00:00").toLocaleDateString("en-US", {
                              weekday: "long", month: "long", day: "numeric"
                            })
                          : "Select a date"}
                      </span>
                    </div>

                    {!selected ? (
                      <div style={{ padding: "28px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                        <Icon.Upcoming style={{ width: 18, height: 18, stroke: "var(--text-muted)", strokeWidth: 1.8 }} />
                        Click a highlighted date to see exams
                      </div>
                    ) : selectedExams.length === 0 ? (
                      <div style={{ padding: "28px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
                        No exams on this date.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        {selectedExams.map((exam, i) => (
                          <div key={exam.exam_id} style={{
                            padding: "14px 20px",
                            borderBottom: i < selectedExams.length - 1 ? "1px solid var(--border)" : "none",
                            display: "flex", flexDirection: "column", gap: 6
                          }}>
                            <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>
                              {exam.title}
                            </div>
                            <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <Icon.Exam style={{ width: 14, height: 14, stroke: "var(--text-muted)", fill: "none" }} />
                                {exam.subject}
                              </span>
                              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <Icon.Schedule style={{ width: 14, height: 14, stroke: "var(--text-muted)", fill: "none" }} />
                                {exam.time}
                              </span>
                              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <Icon.Upcoming style={{ width: 14, height: 14, stroke: "var(--text-muted)", fill: "none" }} />
                                {exam.duration_minutes} min
                              </span>
                            </div>
                            <button
                              className="es-btn-start"
                              onClick={() => navigate(`/exam/${exam.exam_id}`)}
                              style={{ marginTop: 4, alignSelf: "flex-start" }}
                            >
                              Start Exam
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Next upcoming exam */}
                  {(() => {
                    const upcoming = exams
                      .filter(e => e.date >= todayKey)
                      .sort((a, b) => a.date.localeCompare(b.date))[0]
                    if (!upcoming) return null
                    return (
                      <div className="es-card" style={{ padding: 20 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 8 }}>
                          Next Up
                        </div>
                        <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>
                          {upcoming.title}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                          {new Date(upcoming.date + "T00:00:00").toLocaleDateString("en-US", {
                            weekday: "short", month: "short", day: "numeric"
                          })} · {upcoming.time}
                        </div>
                      </div>
                    )
                  })()}

                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
