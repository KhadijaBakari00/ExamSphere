import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./Dashboard.css"
import { Icon } from "./Icons"
import { clearSessionPreservingOnboarding } from './profileUtils'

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
          onClick={() => { clearSessionPreservingOnboarding(); navigate("/login") }}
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
            <div style={{ marginBottom: 20 }}>
              <h1 className="es-page-title">Exam Schedule</h1>
              <p className="es-page-sub">Plan your study and stay ahead of your deadlines.</p>
            </div>

            {loading ? (
              <div className="es-loading"><div className="es-spinner" /></div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 30, alignItems: "start" }}>

                {/* ── Neumorphic Calendar ── */}
                <div className="neumorph-card" style={{ padding: 24 }}>

                  {/* Month navigation */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 30 }}>
                    <button onClick={prevMonth} className="neumorph-btn" style={{ padding: '8px 16px', borderRadius: 10 }}>‹</button>

                    <span style={{
                      fontFamily: "'Outfit', sans-serif", fontWeight: 700,
                      fontSize: 18, color: "var(--text)"
                    }}>
                      {MONTHS[viewMonth]} {viewYear}
                    </span>

                    <button onClick={nextMonth} className="neumorph-btn" style={{ padding: '8px 16px', borderRadius: 10 }}>›</button>
                  </div>

                  {/* Day headers */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 12 }}>
                    {DAYS.map(d => (
                      <div key={d} style={{
                        textAlign: "center", fontSize: 11, fontWeight: 700,
                        color: "var(--text-muted)", padding: "4px 0",
                        textTransform: "uppercase", letterSpacing: "0.8px"
                      }}>{d}</div>
                    ))}
                  </div>

                  {/* Calendar cells */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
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
                            borderRadius: 12,
                            cursor: hasExam ? "pointer" : "default",
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: 14,
                            fontWeight: isToday || isSel ? 700 : 500,
                            color: isSel   ? "#fff"
                                 : isToday ? "var(--accent)"
                                 : hasExam ? "var(--text)"
                                 : "var(--text-sub)",
                            background: isSel   ? "var(--accent)"
                                      : isToday ? "var(--bg-card)"
                                      : "transparent",
                            boxShadow: isSel ? 'none' : isToday ? 'inset 2px 2px 5px #b8bcc4, inset -2px -2px 5px #ffffff' : 'none',
                            border: isToday && !isSel
                                      ? "2px solid var(--accent)"
                                      : "none",
                            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                          }}
                          className={hasExam && !isSel ? "neumorph-btn" : ""}
                        >
                          {day}
                          {hasExam && (
                            <div style={{
                              width: 6, height: 6, borderRadius: "50%",
                              background: isSel ? "rgba(255,255,255,0.9)" : "var(--accent)",
                              position: "absolute",
                              bottom: 6,
                            }} />
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Legend */}
                  <div style={{ display: "flex", gap: 16, marginTop: 30, paddingTop: 20, borderTop: "1px solid var(--border-soft)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>
                      <div className="neumorph-card" style={{ width: 14, height: 14, padding: 0, borderRadius: 4, background: 'var(--bg)', boxShadow: '2px 2px 4px #b8bcc4, -2px -2px 4px #ffffff' }} />
                      Available
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>
                      <div style={{ width: 14, height: 14, borderRadius: 4, background: "var(--accent)" }} />
                      Selected
                    </div>
                  </div>
                </div>

                {/* ── Side Panel ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

                  {/* Total count card */}
                  <div className="neumorph-card" style={{ padding: 24, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                      Scheduled Exams
                    </div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 42, fontWeight: 800, color: "var(--accent)", lineHeight: 1 }}>
                      {exams.length}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-sub)", marginTop: 10, fontWeight: 500 }}>
                      Across {Object.keys(examMap).length} active dates
                    </div>
                  </div>

                  {/* Selected date exams */}
                  <div className="neumorph-card" style={{ padding: 0, overflow: "hidden" }}>
                    <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border-soft)', background: 'rgba(0,0,0,0.02)' }}>
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                        {selected
                          ? new Date(selected + "T00:00:00").toLocaleDateString("en-US", {
                              weekday: "long", month: "long", day: "numeric"
                            })
                          : "Select Date"}
                      </span>
                    </div>

                    {!selected ? (
                      <div style={{ padding: "40px 24px", textAlign: "center", color: "var(--text-muted)", fontSize: 14, display: "flex", flexDirection: 'column', alignItems: "center", justifyContent: "center", gap: 12 }}>
                        <Icon.Schedule style={{ width: 24, height: 24, stroke: "var(--text-muted)", strokeWidth: 1.5, opacity: 0.5 }} />
                        <span>Select a highlighted date<br/>to view details</span>
                      </div>
                    ) : selectedExams.length === 0 ? (
                      <div style={{ padding: "40px 24px", textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>
                        No exams on this date.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        {selectedExams.map((exam, i) => (
                          <div key={exam.exam_id} style={{
                            padding: "20px 24px",
                            borderBottom: i < selectedExams.length - 1 ? "1px solid var(--border-soft)" : "none",
                            display: "flex", flexDirection: "column", gap: 10
                          }}>
                            <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 15 }}>
                              {exam.title}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                               <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-sub)', background: 'var(--bg)', padding: '4px 10px', borderRadius: 20 }}>
                                 <Icon.Exam style={{ width: 13, height: 13 }} />
                                 {exam.subject}
                               </div>
                               <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-sub)', background: 'var(--bg)', padding: '4px 10px', borderRadius: 20 }}>
                                 <Icon.Schedule style={{ width: 13, height: 13 }} />
                                 {exam.time}
                               </div>
                            </div>
                            <button
                              className="es-btn-start"
                              onClick={() => navigate(`/exam/${exam.exam_id}`)}
                              style={{ marginTop: 6, padding: '10px 20px', borderRadius: 10 }}
                            >
                              Go to Exam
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
                      <div className="neumorph-card" style={{ padding: 24, background: 'var(--accent)', border: 'none', boxShadow: 'none' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "1.2px", marginBottom: 10 }}>
                          Coming Up Next
                        </div>
                        <div style={{ fontWeight: 700, color: "#fff", fontSize: 16, marginBottom: 6 }}>
                          {upcoming.title}
                        </div>
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", fontWeight: 500 }}>
                          {new Date(upcoming.date + "T00:00:00").toLocaleDateString("en-US", {
                            weekday: "short", month: "short", day: "numeric"
                          })} at {upcoming.time}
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
