import { useState, useEffect } from 'react'
import { Icon } from '../Icons'

const BASE = 'http://localhost/ExamSphere/backend'

function statusStyle(status) {
  const map = {
    Active: {
      color: '#10b981',
      bg: 'rgba(16,185,129,0.10)',
    },
    Scheduled: {
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,0.10)',
    },
    Draft: {
      color: '#6b7280',
      bg: 'rgba(107,114,128,0.10)',
    },
    Closed: {
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.10)',
    },
  }

  return map[status] || {
    color: '#6b7280',
    bg: 'rgba(107,114,128,0.10)',
  }
}

export default function AdminExamManagement() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [actionMsg, setActionMsg] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    exam_date: '',
    duration: '',
    total_questions: '',
    status: 'Draft',
  })

  useEffect(() => {
    fetchExams()
  }, [])

  const fetchExams = async () => {
    try {
      const res = await fetch(`${BASE}/admin/get_exams.php`)
      const data = await res.json()
      setExams(Array.isArray(data) ? data : [])
    } catch {
      setExams([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = exams.filter((exam) => {
    const title = exam.title || ''
    const subject = exam.subject || ''
    const status = exam.status || ''

    const matchSearch =
      title.toLowerCase().includes(search.toLowerCase()) ||
      subject.toLowerCase().includes(search.toLowerCase())

    const matchStatus = statusFilter === 'All' || status === statusFilter

    return matchSearch && matchStatus
  })

  {/*const openAdd = () => {
    setEditTarget(null)
    setFormData({
      title: '',
      subject: '',
      exam_date: '',
      duration: '',
      total_questions: '',
      status: 'Draft',
    })
    setShowModal(true)
  }
*/}
  const openEdit = (exam) => {
    setEditTarget(exam)
    setFormData({
      title: exam.title || '',
      subject: exam.subject || '',
      exam_date: exam.exam_date || '',
      duration: exam.duration || '',
      total_questions: exam.total_questions || '',
      status: exam.status || 'Draft',
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.subject.trim()) {
      setActionMsg('Exam title and subject are required.')
      setTimeout(() => setActionMsg(''), 3000)
      return
    }

    const endpoint = editTarget
      ? `${BASE}/admin/update_exam.php`
      : `${BASE}/admin/add_exam.php`

    const body = editTarget
      ? { ...formData, exam_id: editTarget.id || editTarget.exam_id }
      : formData

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (data.success) {
        if (editTarget) {
          setExams((prev) =>
            prev.map((exam) =>
              (exam.id || exam.exam_id) === (editTarget.id || editTarget.exam_id)
                ? { ...exam, ...formData }
                : exam
            )
          )
        } else {
          setExams((prev) => [
            ...prev,
            {
              id: data.exam_id,
              ...formData,
              created_at: new Date().toLocaleDateString('en-GB'),
            },
          ])
        }

        setShowModal(false)
        setActionMsg(editTarget ? 'Exam updated successfully.' : 'Exam added successfully.')
        setTimeout(() => setActionMsg(''), 3000)
      } else {
        setActionMsg(data.message || 'Action failed.')
        setTimeout(() => setActionMsg(''), 3000)
      }
    } catch {
      setActionMsg('Could not connect to server.')
      setTimeout(() => setActionMsg(''), 3000)
    }
  }

  const handleDelete = async (exam) => {
    const examId = exam.id || exam.exam_id

    if (!window.confirm(`Delete ${exam.title}?`)) return

    try {
      const res = await fetch(`${BASE}/admin/delete_exam.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ exam_id: examId }),
      })

      const data = await res.json()

      if (data.success) {
        setExams((prev) => prev.filter((e) => (e.id || e.exam_id) !== examId))
        setActionMsg('Exam deleted successfully.')
        setTimeout(() => setActionMsg(''), 3000)
      } else {
        setActionMsg(data.message || 'Could not delete exam.')
        setTimeout(() => setActionMsg(''), 3000)
      }
    } catch {
      setActionMsg('Could not connect to server.')
      setTimeout(() => setActionMsg(''), 3000)
    }
  }

  return (
    <div className="es-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="es-page-title">Exam Management</h1>
          <p className="es-page-sub">
            View and manage exams across the platform.
          </p>
        </div>

        {/*<button
          className="es-btn-start"
          onClick={openAdd}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
          Add Exam
        </button> */}
      </div>

      {actionMsg && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            fontSize: 13,
            background: 'rgba(99,102,241,0.10)',
            color: 'var(--accent)',
            fontWeight: 600,
          }}
        >
          {actionMsg}
        </div>
      )}

      <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="es-stat-card">
          <div className="es-stat-icon blue">
            <Icon.Exam />
          </div>
          <div>
            <div className="es-stat-label">Total Exams</div>
            <div className="es-stat-value">{exams.length}</div>
            <div className="es-stat-note">All created exams</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon green">
            <Icon.Upcoming />
          </div>
          <div>
            <div className="es-stat-label">Active</div>
            <div className="es-stat-value">
              {exams.filter((exam) => exam.status === 'Active').length}
            </div>
            <div className="es-stat-note">Currently open</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon purple">
            <Icon.Dashboard />
          </div>
          <div>
            <div className="es-stat-label">Scheduled</div>
            <div className="es-stat-value">
              {exams.filter((exam) => exam.status === 'Scheduled').length}
            </div>
            <div className="es-stat-note">Upcoming exams</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon amber">
            <Icon.Results />
          </div>
          <div>
            <div className="es-stat-label">Drafts</div>
            <div className="es-stat-value">
              {exams.filter((exam) => exam.status === 'Draft').length}
            </div>
            <div className="es-stat-note">Not published yet</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="es-search" style={{ flex: 1 }}>
          <Icon.Search
            style={{
              width: 14,
              height: 14,
              stroke: 'var(--text-muted)',
              fill: 'none',
              flexShrink: 0,
            }}
          />
          <input
            type="text"
            placeholder="Search by exam title or subject…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-sub)',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {['All', 'Active', 'Scheduled', 'Draft', 'Closed'].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="es-card">
        <div className="es-card-header">
          <span className="es-card-title">All Exams</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="es-loading">
            <div className="es-spinner" /> Loading exams
          </div>
        ) : filtered.length === 0 ? (
          <div className="es-empty">No exams found.</div>
        ) : (
          <table className="es-table">
            <thead>
              <tr>
                <th>Exam Title</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((exam, idx) => {
                const s = statusStyle(exam.status)
                return (
                  <tr key={exam.id || exam.exam_id || idx}>
                    <td className="es-exam-name">{exam.title}</td>
                    <td>
                      <span
                        className="es-subject-badge"
                        style={{
                          color: 'var(--text-sub)',
                          background: 'var(--bg-hover)',
                        }}
                      >
                        {exam.subject}
                      </span>
                    </td>
                    <td className="es-date">{exam.exam_date || '—'}</td>
                    <td className="es-date">
                      {exam.duration ? `${exam.duration} mins` : '—'}
                    </td>
                    <td className="es-date">{exam.total_questions || '—'}</td>
                    <td>
                      <span
                        className="es-status"
                        style={{
                          color: s.color,
                          background: s.bg,
                        }}
                      >
                        {exam.status || 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => openEdit(exam)}
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: 'var(--accent)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '3px 8px',
                            borderRadius: 6,
                          }}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(exam)}
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: '#ef4444',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '3px 8px',
                            borderRadius: 6,
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card)',
              borderRadius: 16,
              padding: 28,
              width: 500,
              boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
              border: '1px solid var(--border)',
            }}
          >
            <h2
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--text-main)',
                marginBottom: 20,
              }}
            >
              {editTarget ? 'Edit Exam' : 'Add New Exam'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="es-field-label">Exam Title</label>
                <input
                  type="text"
                  placeholder="e.g. Biology Midterm Exam"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, title: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label className="es-field-label">Subject</label>
                <input
                  type="text"
                  placeholder="e.g. Biology"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, subject: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="es-field-label">Exam Date</label>
                  <input
                    type="date"
                    value={formData.exam_date}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, exam_date: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Duration</label>
                  <input
                    type="number"
                    placeholder="Minutes"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, duration: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="es-field-label">Total Questions</label>
                  <input
                    type="number"
                    placeholder="e.g. 50"
                    value={formData.total_questions}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        total_questions: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, status: e.target.value }))
                    }
                    style={inputStyle}
                  >
                    {['Draft', 'Scheduled', 'Active', 'Closed'].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <button
                onClick={handleSave}
                className="es-btn-start"
                style={{ flex: 1, padding: '10px 0', fontSize: 14 }}
              >
                {editTarget ? 'Save Changes' : 'Add Exam'}
              </button>

              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '10px 18px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-hover)',
                  color: 'var(--text-sub)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const inputStyle = {
  marginTop: 4,
  width: '100%',
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-hover)',
  color: 'var(--text-main)',
  fontSize: 13,
}