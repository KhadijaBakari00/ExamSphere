import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../Icons'
import '../Dashboard.css'

const BASE = 'http://localhost/ExamSphere/backend'

export default function AdminExams() {
  const navigate = useNavigate()
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`${BASE}/admin/get_exams.php`)
      .then(r => r.json())
      .then(d => setExams(Array.isArray(d) ? d : []))
      .catch(() => setExams([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (exam) => {
    if (!window.confirm(`Delete exam "${exam.title}"?`)) return
    try {
      const res = await fetch(`${BASE}/admin/delete_exam.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: exam.exam_id }),
      })
      const data = await res.json()
      if (data.success) {
        setExams(prev => prev.filter(e => e.exam_id !== exam.exam_id))
        setMessage('Exam deleted.')
        setTimeout(() => setMessage(''), 3000)
      }
    } catch { setMessage('Could not connect.') }
  }

  const filtered = exams.filter(e => {
    const matchSearch =
      (e.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (e.subject || '').toLowerCase().includes(search.toLowerCase()) ||
      (e.teacher_name || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'All' || e.status === statusFilter
    return matchSearch && matchStatus
  })

  const activeCount = exams.filter(e => e.status === 'published').length
  const draftCount = exams.filter(e => e.status === 'draft').length

  return (
    <div className="es-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="es-page-title">Exam Management</h1>
          <p className="es-page-sub">View and manage exams across all teachers.</p>
        </div>
      </div>

      {message && (
        <div style={{ padding: '10px 16px', borderRadius: 8, fontSize: 13, background: 'rgba(16,185,129,0.10)', color: '#10b981', fontWeight: 600 }}>
          {message}
        </div>
      )}

      {/* Stat cards */}
      <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="es-stat-card">
          <div className="es-stat-icon blue"><Icon.Exam /></div>
          <div>
            <div className="es-stat-label">Total Exams</div>
            <div className="es-stat-value">{exams.length}</div>
            <div className="es-stat-note">All created exams</div>
          </div>
        </div>
        <div className="es-stat-card">
          <div className="es-stat-icon green"><Icon.Completed /></div>
          <div>
            <div className="es-stat-label">Published</div>
            <div className="es-stat-value">{activeCount}</div>
            <div className="es-stat-note">Currently available</div>
          </div>
        </div>
        <div className="es-stat-card">
          <div className="es-stat-icon amber"><Icon.Settings /></div>
          <div>
            <div className="es-stat-label">Drafts</div>
            <div className="es-stat-value">{draftCount}</div>
            <div className="es-stat-note">Not published yet</div>
          </div>
        </div>
        <div className="es-stat-card">
          <div className="es-stat-icon purple"><Icon.Students /></div>
          <div>
            <div className="es-stat-label">Teachers</div>
            <div className="es-stat-value">
              {new Set(exams.map(e => e.teacher_name).filter(Boolean)).size}
            </div>
            <div className="es-stat-note">Contributing</div>
          </div>
        </div>
      </div>

      {/* Search + filter */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="es-search" style={{ flex: 1 }}>
          <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search by title, subject or teacher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)',
            background: 'var(--bg-card)', color: 'var(--text-sub)', fontSize: 13, cursor: 'pointer',
          }}
        >
          <option value="All">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Exams table */}
      <div className="es-card">
        <div className="es-card-header">
          <span className="es-card-title">All Exams</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="es-loading"><div className="es-spinner" /> Loading exams</div>
        ) : filtered.length === 0 ? (
          <div className="es-empty">No exams found.</div>
        ) : (
          <table className="es-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(exam => (
                <tr key={exam.exam_id}>
                  <td className="es-exam-name">{exam.title}</td>
                  <td>
                    <span className="es-subject-badge" style={{ color: 'var(--text-sub)', background: 'var(--bg-hover)' }}>
                      {exam.subject || '—'}
                    </span>
                  </td>
                  <td className="es-date">{exam.teacher_name || '—'}</td>
                  <td>
                    <span className="es-status" style={{
                      textTransform: 'capitalize',
                      color: exam.status === 'published' ? '#10b981' : '#f59e0b',
                      background: exam.status === 'published' ? 'rgba(16,185,129,0.10)' : 'rgba(245,158,11,0.10)',
                    }}>
                      {exam.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => navigate('/admin/results', { state: { examId: exam.exam_id } })}
                        style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6 }}
                      >
                        Results
                      </button>
                      <button
                        onClick={() => navigate(`/teacher/edit-exam/${exam.exam_id}`)}
                        style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6 }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(exam)}
                        style={{ fontSize: 12, fontWeight: 600, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6 }}
                      >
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
  )
}
