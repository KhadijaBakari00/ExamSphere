import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'
import { clearSessionPreservingOnboarding } from './profileUtils'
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
          onClick={() => { clearSessionPreservingOnboarding(); navigate('/login') }}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

const StatusBadge = ({ status }) => {
  const colors = {
    published: { color: '#10b981', bg: 'rgba(16,185,129,0.10)' },
    draft:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
  }
  const c = colors[status] || { color: '#6b7280', bg: 'rgba(107,114,128,0.10)' }
  return (
    <span className="es-status" style={{ color: c.color, background: c.bg }}>
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : '—'}
    </span>
  )
}

export default function ManageExams() {
  const navigate   = useNavigate()
  const teacherId  = localStorage.getItem('user_id')
  const firstName  = localStorage.getItem('first_name') || 'Teacher'
  const [exams,    setExams]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [message,  setMessage]  = useState('')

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

  const handleDelete = async (exam) => {
    if (!window.confirm(`Delete "${exam.title}"? This cannot be undone.`)) return
    try {
      const res  = await fetch(`${BASE}/teacher/delete_exam.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: exam.exam_id, teacher_id: teacherId }),
      })
      const data = await res.json()
      if (data.success) {
        setExams(prev => prev.filter(e => e.exam_id !== exam.exam_id))
        setMessage('Exam deleted.')
      } else {
        setMessage(data.message || 'Failed to delete.')
      }
    } catch { setMessage('Could not connect to server.') }
    setTimeout(() => setMessage(''), 3000)
  }

  const toggleStatus = async (exam) => {
    const newStatus = exam.status === 'published' ? 'draft' : 'published'
    try {
      const res  = await fetch(`${BASE}/teacher/update_exam_status.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: exam.exam_id, teacher_id: teacherId, status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        setExams(prev => prev.map(e => e.exam_id === exam.exam_id ? { ...e, status: newStatus } : e))
        setMessage(`Exam ${newStatus}.`)
      } else {
        setMessage(data.message || 'Failed to update status.')
      }
    } catch { setMessage('Could not connect to server.') }
    setTimeout(() => setMessage(''), 3000)
  }

  const filtered = exams.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.subject || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Manage Exams</span>
            <div className="es-search">
              <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
              <input type="text" placeholder="Search exams..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          <div className="es-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 className="es-page-title">Manage Exams</h1>
                <p className="es-page-sub">View, edit, publish, or delete your exams.</p>
              </div>
              <button className="es-btn-start" onClick={() => navigate('/teacher/create-exam')}
                style={{ padding: '10px 18px', fontSize: 13 }}>+ Create Exam</button>
            </div>

            {message && (
              <div style={{ padding: '10px 16px', borderRadius: 8, background: 'rgba(16,185,129,0.08)', color: '#10b981', fontSize: 13, fontWeight: 600 }}>
                {message}
              </div>
            )}

            <div className="es-card">
              <div className="es-card-header">
                <span className="es-card-title">All Exams</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} exam{filtered.length !== 1 ? 's' : ''}</span>
              </div>
              {loading ? (
                <div className="es-loading"><div className="es-spinner" /> Loading</div>
              ) : filtered.length === 0 ? (
                <div className="es-empty">No exams found. Create your first one.</div>
              ) : (
                <table className="es-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(exam => (
                      <tr key={exam.exam_id}>
                        <td className="es-exam-name">{exam.title}</td>
                        <td className="es-date">{exam.subject}</td>
                        <td className="es-date">{exam.start_time ? new Date(exam.start_time).toLocaleDateString('en-GB') : '—'}</td>
                        <td><StatusBadge status={exam.status} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => navigate('/teacher/results', { state: { examId: exam.exam_id } })}
                              style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                              Results
                            </button>
                            <button onClick={() => navigate(`/teacher/edit-exam/${exam.exam_id}`)}
                              style={{ fontSize: 12, color: 'var(--text-sub)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                              Edit
                            </button>
                            <button onClick={() => toggleStatus(exam)}
                              style={{ fontSize: 12, color: 'var(--text-sub)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                              {exam.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button onClick={() => handleDelete(exam)}
                              style={{ fontSize: 12, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
