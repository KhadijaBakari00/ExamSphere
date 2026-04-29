import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

const BASE = "http://localhost/ExamSphere/backend"

function Sidebar({ navigate }) {
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const NAV = [
    { label: 'Dashboard',    path: '/teacher/dashboard',    NavIcon: Icon.Dashboard },
    { label: 'Create Exam',  path: '/teacher/create-exam',  NavIcon: Icon.Create    },
    { label: 'Manage Exams', path: '/teacher/manage-exams', NavIcon: Icon.Manage    },
    { label: 'Question Bank',path: '/teacher/questions',    NavIcon: Icon.Questions },
    { label: 'Students',     path: '/teacher/students',     NavIcon: Icon.Students  },
    { label: 'Results',      path: '/teacher/results',      NavIcon: Icon.Results   },
    { label: 'Profile',      path: '/teacher/profile',      NavIcon: Icon.Profile   },
  ]
  return (
    <aside className="es-sidebar">
      <div className="es-logo">
        <div className="es-logo-mark"><Icon.ExamSphere /></div>
        <span className="es-logo-name">Exam<span>Sphere</span></span>
      </div>
      <nav className="es-nav">
        <div className="es-nav-label">Main</div>
        {NAV.map(item => (
          <button key={item.label} onClick={() => navigate(item.path)}
            className={`es-nav-item${window.location.pathname === item.path ? ' active' : ''}`}>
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
            <div className="es-user-role">Teacher</div>
          </div>
        </div>
        <button className="es-nav-item logout"
          onClick={() => { localStorage.clear(); navigate('/login') }}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

function scoreColor(pct) {
  if (pct >= 85) return { color: '#10b981', bg: 'rgba(16,185,129,0.10)' }
  if (pct >= 60) return { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' }
  return { color: '#ef4444', bg: 'rgba(239,68,68,0.10)' }
}

// ── Student detail drawer ─────────────────────────────────────
function StudentDrawer({ student, onClose }) {
  const [history, setHistory]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetch(`${BASE}/get_student_history.php?student_id=${student.student_id}`)
      .then(r => r.json())
      .then(d => setHistory(Array.isArray(d) ? d : []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }, [student.student_id])

  const avg = history.length
    ? Math.round(history.reduce((s, h) => s + parseFloat(h.percentage || 0), 0) / history.length)
    : null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(3px)',
      display: 'flex', justifyContent: 'flex-end',
    }} onClick={onClose}>
      <div style={{
        width: 420, height: '100%', background: 'var(--bg-card)',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto',
      }} onClick={e => e.stopPropagation()}>

        {/* Drawer header */}
        <div style={{
          padding: '24px 24px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'var(--accent)', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 700, fontFamily: "'Outfit',sans-serif",
              flexShrink: 0,
            }}>
              {student.first_name?.[0]}{student.last_name?.[0]}
            </div>
            <div>
              <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                {student.first_name} {student.last_name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Student</div>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: 20, lineHeight: 1, padding: 4,
          }}>×</button>
        </div>

        {/* Profile info */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Student Number', value: student.student_number, mono: true },
            { label: 'Email',          value: student.email },
            { label: 'Group',          value: student.group_name || '—' },
            { label: 'Joined',         value: student.created_at ? new Date(student.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—' },
          ].map(row => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{row.label}</span>
              <span style={{
                fontSize: 13, color: 'var(--text-sub)', fontWeight: 600,
                fontFamily: row.mono ? 'monospace' : 'inherit',
                background: row.mono ? 'var(--bg)' : 'transparent',
                padding: row.mono ? '2px 8px' : 0,
                borderRadius: row.mono ? 5 : 0,
              }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Avg score */}
        {avg !== null && (
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>Average Score</span>
              <span style={{
                ...scoreColor(avg),
                fontSize: 13, fontWeight: 700, padding: '3px 12px',
                borderRadius: 20, fontFamily: "'Outfit',sans-serif",
              }}>{avg}%</span>
            </div>
          </div>
        )}

        {/* Exam history */}
        <div style={{ padding: '20px 24px', flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 14, fontFamily: "'Outfit',sans-serif" }}>
            Exam History
          </div>
          {loading ? (
            <div className="es-loading" style={{ padding: 20 }}><div className="es-spinner" /></div>
          ) : history.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', paddingTop: 20 }}>
              No exams taken yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {history.map((h, i) => {
                const pct = parseFloat(h.percentage || 0)
                const s = scoreColor(pct)
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', borderRadius: 10,
                    border: '1px solid var(--border)', background: 'var(--bg)',
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{h.exam_title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {h.submitted_at ? new Date(h.submitted_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </div>
                    </div>
                    <span style={{ ...s, fontSize: 13, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────
export default function Students() {
  const navigate  = useNavigate()
  const teacherId = localStorage.getItem('user_id')
  const firstName = localStorage.getItem('first_name') || 'Teacher'

  const [students,  setStudents]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [selected,  setSelected]  = useState(null)

  useEffect(() => {
    fetch(`${BASE}/get_students.php?teacher_id=${teacherId}`)
      .then(r => r.json())
      .then(d => setStudents(Array.isArray(d) ? d : []))
      .catch(() => setStudents([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = students.filter(s =>
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    (s.student_number || '').includes(search) ||
    (s.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.group_name || '').toLowerCase().includes(search.toLowerCase())
  )

  // Summary stats
  const totalExamsTaken = students.reduce((acc, s) => acc + (parseInt(s.exams_taken) || 0), 0)
  const overallAvg = students.length && students.some(s => s.avg_score != null)
    ? Math.round(students.reduce((acc, s) => acc + parseFloat(s.avg_score || 0), 0) / students.filter(s => s.avg_score != null).length)
    : 0

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">

          <header className="es-header">
            <span className="es-header-title">Students</span>
            <div className="es-search">
              <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
              <input type="text" placeholder="Search by name, number, email..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          <div className="es-content">

            <div>
              <h1 className="es-page-title">Students</h1>
              <p className="es-page-sub">All students who have taken or are enrolled in your exams.</p>
            </div>

            {/* Stat cards */}
            <div className="es-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {[
                { label: 'Total Students',  value: students.length,  cls: 'blue'   },
                { label: 'Exams Taken',     value: totalExamsTaken,  cls: 'green'  },
                { label: 'Class Average',   value: overallAvg ? `${overallAvg}%` : '—', cls: 'purple' },
              ].map(c => (
                <div key={c.label} className="es-stat-card">
                  <div className={`es-stat-icon ${c.cls}`}>
                    <Icon.Students />
                  </div>
                  <div>
                    <div className="es-stat-label">{c.label}</div>
                    <div className="es-stat-value">{loading ? '—' : c.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Student table */}
            <div className="es-card">
              <div className="es-card-header">
                <span className="es-card-title">Student Roster</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {filtered.length} student{filtered.length !== 1 ? 's' : ''}
                </span>
              </div>

              {loading ? (
                <div className="es-loading"><div className="es-spinner" /> Loading students</div>
              ) : filtered.length === 0 ? (
                <div className="es-empty">No students found.</div>
              ) : (
                <table className="es-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Student No.</th>
                      <th>Email</th>
                      <th>Group</th>
                      <th>Exams Taken</th>
                      <th>Avg Score</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s, i) => {
                      const avg = s.avg_score != null ? parseFloat(s.avg_score) : null
                      const sc  = avg !== null ? scoreColor(avg) : null
                      return (
                        <tr key={i}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{
                                width: 30, height: 30, borderRadius: '50%',
                                background: 'var(--accent-soft)', color: 'var(--accent)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 11, fontWeight: 700, flexShrink: 0,
                                fontFamily: "'Outfit',sans-serif",
                              }}>
                                {s.first_name?.[0]}{s.last_name?.[0]}
                              </div>
                              <span className="es-exam-name">{s.first_name} {s.last_name}</span>
                            </div>
                          </td>
                          <td>
                            <span style={{
                              fontFamily: 'monospace', fontSize: 12,
                              background: 'var(--bg)', color: 'var(--text-sub)',
                              padding: '2px 8px', borderRadius: 5,
                            }}>{s.student_number}</span>
                          </td>
                          <td className="es-date">{s.email}</td>
                          <td className="es-date">{s.group_name || '—'}</td>
                          <td className="es-date">{s.exams_taken ?? 0}</td>
                          <td>
                            {sc ? (
                              <span className="es-score-badge" style={{ color: sc.color, background: sc.bg }}>
                                {avg.toFixed(1)}%
                              </span>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                            )}
                          </td>
                          <td>
                            <button onClick={() => setSelected(s)}
                              style={{
                                fontSize: 12, fontWeight: 600, padding: '4px 12px',
                                borderRadius: 6, border: 'none', cursor: 'pointer',
                                background: 'var(--accent-soft)', color: 'var(--accent)',
                                fontFamily: "'DM Sans',sans-serif",
                              }}>
                              View Profile
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {selected && <StudentDrawer student={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}