import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'
import UserAvatar from './UserAvatar'

const BASE = "http://localhost/ExamSphere/backend"

function StatusBadge({ status }) {
  const styles = {
    published: { color: "#10b981", bg: "rgba(16,185,129,0.10)" },
    draft: { color: "#f59e0b", bg: "rgba(245,158,11,0.10)" },
  }
  const s = styles[status] || { color: "#6b7280", bg: "rgba(107,114,128,0.10)" }
  return (
    <span className="es-status" style={{ color: s.color, background: s.bg }}>
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : '—'}
    </span>
  )
}

function BarChart({ data }) {
  if (!data || data.length === 0)
    return <div className="es-empty" style={{ height: 100 }}>No performance data yet</div>
  const max = Math.max(...data.map(d => d.avg), 1)
  const colors = ['var(--accent)', 'var(--green)', 'var(--amber)', 'var(--purple)']
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 100 }}>
      {data.map((d, i) => (
        <div
          key={d.subject}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            flex: 1,
          }}
        >
          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-sub)' }}>
            {Math.round(d.avg)}%
          </span>
          <div
            style={{
              width: '100%',
              height: `${Math.max((d.avg / max) * 80, 4)}px`,
              background: colors[i % colors.length],
              borderRadius: '4px 4px 0 0',
              opacity: 0.85,
            }}
          />
          <span
            style={{
              fontSize: 10,
              color: 'var(--text-muted)',
              textAlign: 'center',
              overflow: 'hidden',
              maxWidth: '100%',
              whiteSpace: 'nowrap',
            }}
          >
            {d.subject}
          </span>
        </div>
      ))}
    </div>
  )
}

function Sidebar({ activePath, navigate }) {
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const NAV = [
    { label: 'Dashboard',    path: '/teacher/dashboard',    NavIcon: Icon.Dashboard },
    { label: 'Create Exam',  path: '/teacher/create-exam',  NavIcon: Icon.Create    },
    { label: 'Manage Exams', path: '/teacher/manage-exams', NavIcon: Icon.Manage    },
    { label: 'Questions',    path: '/teacher/questions',    NavIcon: Icon.Questions },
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
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className={`es-nav-item${activePath === item.path ? ' active' : ''}`}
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
            <div className="es-user-role">Teacher</div>
          </div>
        </div>
        <button
          className="es-nav-item logout"
          onClick={() => {
            clearSessionPreservingOnboarding()
            navigate('/login')
          }}
        >
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

export default function TeacherDashboard() {
  const navigate = useNavigate()
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const teacherId = localStorage.getItem('user_id')
  const [stats, setStats] = useState({ total_exams: 0, total_students: 0, total_questions: 0 })
  const [recentExams, setRecent] = useState([])
  const [perfData, setPerf] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await fetch(`${BASE}/teacher/get_teacher_exams.php?teacher_id=${teacherId}`)
        const data = await res.json()
        if (data.success) {
          setRecent(data.exams || [])
          setStats({
            total_exams: data.total_exams || 0,
            total_students: data.total_students || 0,
            total_questions: data.total_questions || 0,
          })
          setPerf(data.performance || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [teacherId])

  const fmtDate = d =>
    d
      ? new Date(d).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—'

  // Filter exams by search term
  const filteredExams = recentExams.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.subject || '').toLowerCase().includes(search.toLowerCase())
  )

  const statCards = [
    { label: 'Total Exams', value: stats.total_exams, NavIcon: Icon.Exam, cls: 'blue' },
    { label: 'Total Students', value: stats.total_students, NavIcon: Icon.Students, cls: 'green' },
    { label: 'Total Questions', value: stats.total_questions, NavIcon: Icon.Questions, cls: 'purple' },
  ]

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar activePath="/teacher/dashboard" navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Teacher Dashboard</span>
            <div className="es-search">
              <Icon.Search
                style={{
                  width: 14,
                  height: 14,
                  stroke: 'var(--text-muted)',
                  flexShrink: 0,
                  fill: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Search exams..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="es-avatar">{firstName[0]}</div>
          </header>
          <div className="es-content">
            <div>
              <h1 className="es-page-title">Welcome back, {firstName}</h1>
              <p className="es-page-sub">Here is an overview of your exams and students.</p>
            </div>
            <div className="es-stats" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
              {statCards.map(c => (
                <div key={c.label} className="es-stat-card">
                  <div className={`es-stat-icon ${c.cls}`}>
                    <c.NavIcon />
                  </div>
                  <div>
                    <div className="es-stat-label">{c.label}</div>
                    <div className="es-stat-value">{loading ? '—' : c.value}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="es-grid" style={{ gridTemplateColumns: '1fr 250px' }}>
              <div className="es-card">
                <div className="es-card-header">
                  <span className="es-card-title">Recent Exams</span>
                  <button className="es-view-all" onClick={() => navigate('/teacher/manage-exams')}>
                    View All
                  </button>
                </div>
                {loading ? (
                  <div className="es-loading">
                    <div className="es-spinner" /> Loading exams
                  </div>
                ) : recentExams.length === 0 ? (
                  <div className="es-empty">
                    <p style={{ marginBottom: 14 }}>No exams yet.</p>
                    <button
                      className="es-btn-start"
                      onClick={() => navigate('/teacher/create-exam')}
                    >
                      + Create First Exam
                    </button>
                  </div>
                ) : filteredExams.length === 0 ? (
                  <div className="es-empty">No exams match your search.</div>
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
                      {filteredExams.map(exam => (
                        <tr key={exam.exam_id}>
                          <td className="es-exam-name">{exam.title}</td>
                          <td className="es-date">{fmtDate(exam.start_time)}</td>
                          <td className="es-date">{exam.student_count ?? 0}</td>
                          <td>
                            <StatusBadge status={exam.status} />
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button 
                                onClick={() => navigate(`/teacher/edit-exam/${exam.exam_id}`)}
                                style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sub)', background: 'var(--bg)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6, cursor: 'pointer' }}
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => navigate('/teacher/results', { state: { examId: exam.exam_id } })}
                                style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', background: 'var(--accent-soft)', border: 'none', padding: '4px 8px', borderRadius: 6, cursor: 'pointer' }}
                              >
                                Results
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <div className="es-card">
                <div className="es-card-header">
                  <span className="es-card-title">Performance</span>
                </div>
                <div style={{ padding: '16px 16px 12px' }}>
                  {loading ? (
                    <div className="es-loading">
                      <div className="es-spinner" />
                    </div>
                  ) : (
                    <BarChart data={perfData} />
                  )}
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 10 }}>
                    Avg score by subject
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
              {[
                {
                  label: 'Create New Exam',
                  path: '/teacher/create-exam',
                  NavIcon: Icon.Create,
                  primary: true,
                },
                { label: 'Manage Exams', path: '/teacher/manage-exams', NavIcon: Icon.Manage, primary: false },
                { label: 'View Results', path: '/teacher/results', NavIcon: Icon.Results, primary: false },
              ].map(a => (
                <button
                  key={a.label}
                  onClick={() => navigate(a.path)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-lg)',
                    border: a.primary ? 'none' : '1px solid var(--border)',
                    background: a.primary ? 'var(--accent)' : 'var(--bg-card)',
                    color: a.primary ? 'white' : 'var(--text-sub)',
                    fontSize: 13.5,
                    fontWeight: 600,
                    fontFamily: "'DM Sans',sans-serif",
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <a.NavIcon
                    style={{
                      width: 17,
                      height: 17,
                      flexShrink: 0,
                      stroke: a.primary ? 'white' : 'var(--text-muted)',
                      fill: 'none',
                      strokeWidth: 1.8,
                    }}
                  />
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
