import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

const BASE = 'http://localhost/ExamSphere/backend'

function Sidebar({ navigate }) {
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const NAV = [
    { label: 'Dashboard',    path: '/teacher/dashboard',       NavIcon: Icon.Dashboard },
    { label: 'Create Exam',  path: '/teacher/create-exam',     NavIcon: Icon.Create    },
    { label: 'Manage Exams', path: '/teacher/manage-exams',    NavIcon: Icon.Manage    },
    { label: 'Question Bank',path: '/teacher/questions',       NavIcon: Icon.Questions },
    { label: 'Students',     path: '/teacher/students',        NavIcon: Icon.Students  },
    { label: 'Results',      path: '/teacher/results',         NavIcon: Icon.Results   },
    { label: 'Profile',      path: '/teacher/profile',         NavIcon: Icon.Profile   },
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

function ScoreBadge({ pct }) {
  const s = pct >= 85 ? { color: '#10b981', bg: 'rgba(16,185,129,0.10)' }
          : pct >= 60 ? { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' }
          : { color: '#ef4444', bg: 'rgba(239,68,68,0.10)' }
  return (
    <span className="es-score-badge" style={{ color: s.color, background: s.bg }}>
      {pct.toFixed(1)}%
    </span>
  )
}

export default function Results() {
  const navigate    = useNavigate()
  const teacherId   = localStorage.getItem('user_id')
  const firstName   = localStorage.getItem('first_name') || 'Teacher'
  const [exams,     setExams]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [selected,  setSelected]  = useState(null)
  const [results,   setResults]   = useState([])
  const [resLoading, setResLoading] = useState(false)

  useEffect(() => {
    fetch(`${BASE}/teacher/get_teacher_exams.php?teacher_id=${teacherId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setExams(d.exams || []);
        } else {
          setExams([]);
        }
      })
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [teacherId])

  const loadResults = async (examId) => {
    setResLoading(true)
    try {
      const res  = await fetch(`${BASE}/teacher/get_exam_results.php?exam_id=${examId}&teacher_id=${teacherId}`)
      const data = await res.json()
      setResults(Array.isArray(data) ? data : [])
      setSelected(examId)
    } catch { setResults([]) }
    setResLoading(false)
  }

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Results</span>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          <div className="es-content">
            <div>
              <h1 className="es-page-title">Exam Results</h1>
              <p className="es-page-sub">Select an exam to view student scores.</p>
            </div>

            {selected ? (
              <>
                <button onClick={() => setSelected(null)} style={{
                  background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer',
                  fontWeight: 600, fontSize: 14, marginBottom: 8, alignSelf: 'flex-start',
                }}>
                  ← Back to exams list
                </button>

                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Results for: {exams.find(e => e.exam_id === selected)?.title}</span>
                  </div>
                  {resLoading ? (
                    <div className="es-loading"><div className="es-spinner" /> Loading</div>
                  ) : results.length === 0 ? (
                    <div className="es-empty">No submissions yet.</div>
                  ) : (
                    <table className="es-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Student No.</th>
                          <th>Email</th>
                          <th>Score</th>
                          <th>Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((r, i) => (
                          <tr key={i}>
                            <td className="es-exam-name">{r.first_name} {r.last_name}</td>
                            <td className="es-date" style={{ fontFamily: 'monospace' }}>{r.student_number}</td>
                            <td className="es-date">{r.email}</td>
                            <td><ScoreBadge pct={parseFloat(r.percentage || 0)} /></td>
                            <td className="es-date">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString('en-GB') : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            ) : (
              <div className="es-card">
                <div className="es-card-header">
                  <span className="es-card-title">Your Exams</span>
                </div>
                {loading ? (
                  <div className="es-loading"><div className="es-spinner" /> Loading</div>
                ) : exams.length === 0 ? (
                  <div className="es-empty">No exams created yet.</div>
                ) : (
                  <table className="es-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Subject</th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {exams.map(exam => (
                        <tr key={exam.exam_id}>
                          <td className="es-exam-name">{exam.title}</td>
                          <td className="es-date">{exam.subject}</td>
                          <td className="es-date" style={{ textTransform: 'capitalize' }}>{exam.status}</td>
                          <td>
                            <button onClick={() => loadResults(exam.exam_id)}
                              className="es-btn-start">View Results</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
