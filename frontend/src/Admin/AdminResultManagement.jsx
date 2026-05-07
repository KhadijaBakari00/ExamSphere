import { useEffect, useState } from 'react'
import { Icon } from '../Icons'

const BASE = 'http://localhost/ExamSphere/backend'

function statusStyle(status) {
  const map = {
    Passed: { color: '#10b981', bg: 'rgba(16,185,129,0.10)' },
    Failed: { color: '#ef4444', bg: 'rgba(239,68,68,0.10)' },
    Pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
  }

  return map[status] || {
    color: '#6b7280',
    bg: 'rgba(107,114,128,0.10)',
  }
}

export default function AdminResultManagement() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [actionMsg, setActionMsg] = useState('')

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      const res = await fetch(`${BASE}/admin/get_results.php`)
      const data = await res.json()
      setResults(Array.isArray(data) ? data : [])
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = results.filter((item) => {
    const studentName = item.student_name || ''
    const examTitle = item.exam_title || ''
    const subject = item.subject || ''
    const status = item.status || ''

    const matchSearch =
      studentName.toLowerCase().includes(search.toLowerCase()) ||
      examTitle.toLowerCase().includes(search.toLowerCase()) ||
      subject.toLowerCase().includes(search.toLowerCase())

    const matchStatus = statusFilter === 'All' || status === statusFilter

    return matchSearch && matchStatus
  })

  const totalResults = results.length

  const averageScore =
    totalResults === 0
      ? 0
      : Math.round(
          results.reduce((sum, item) => sum + Number(item.score || 0), 0) / totalResults
        )

  const passedCount = results.filter((item) => item.status === 'Passed').length
  const failedCount = results.filter((item) => item.status === 'Failed').length

  const handleDelete = async (result) => {
    const resultId = result.result_id || result.id

    if (!window.confirm(`Delete result for ${result.student_name}?`)) return

    try {
      const res = await fetch(`${BASE}/admin/delete_result.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result_id: resultId }),
      })

      const data = await res.json()

      if (data.success) {
        setResults((prev) =>
          prev.filter((item) => (item.result_id || item.id) !== resultId)
        )
        setActionMsg('Result deleted successfully.')
        setTimeout(() => setActionMsg(''), 3000)
      } else {
        setActionMsg(data.message || 'Could not delete result.')
        setTimeout(() => setActionMsg(''), 3000)
      }
    } catch {
      setActionMsg('Could not connect to server.')
      setTimeout(() => setActionMsg(''), 3000)
    }
  }

  return (
    <div className="es-content">
      <div>
        <h1 className="es-page-title">Results Management</h1>
        <p className="es-page-sub">
          View, search, and manage student exam results across the platform.
        </p>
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
            <Icon.Results />
          </div>
          <div>
            <div className="es-stat-label">Total Results</div>
            <div className="es-stat-value">{totalResults}</div>
            <div className="es-stat-note">All submitted exams</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon purple">
            <Icon.Score />
          </div>
          <div>
            <div className="es-stat-label">Average Score</div>
            <div className="es-stat-value">
              {averageScore}
              <span>%</span>
            </div>
            <div className="es-stat-note">Across all results</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon green">
            <Icon.Success />
          </div>
          <div>
            <div className="es-stat-label">Passed</div>
            <div className="es-stat-value">{passedCount}</div>
            <div className="es-stat-note">Score 50% and above</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon red" style={{ background: 'rgba(239,68,68,0.10)' }}>
            <Icon.Error />
          </div>
          <div>
            <div className="es-stat-label">Failed</div>
            <div className="es-stat-value" style={{ color: '#ef4444' }}>
              {failedCount}
            </div>
            <div className="es-stat-note">Below pass mark</div>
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
            placeholder="Search by student, exam, or subject…"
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
          {['All', 'Passed', 'Failed', 'Pending'].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="es-card">
        <div className="es-card-header">
          <span className="es-card-title">All Results</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="es-loading">
            <div className="es-spinner" /> Loading results
          </div>
        ) : filtered.length === 0 ? (
          <div className="es-empty">No results found.</div>
        ) : (
          <table className="es-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Subject</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((item, idx) => {
                const status = item.status || 'Pending'
                const s = statusStyle(status)

                return (
                  <tr key={item.result_id || item.id || idx}>
                    <td className="es-exam-name">{item.student_name || '—'}</td>
                    <td>{item.exam_title || '—'}</td>
                    <td>
                      <span
                        className="es-subject-badge"
                        style={{
                          color: 'var(--text-sub)',
                          background: 'var(--bg-hover)',
                        }}
                      >
                        {item.subject || '—'}
                      </span>
                    </td>
                    <td className="es-date">{item.score ?? '—'}%</td>
                    <td className="es-date">{item.grade || '—'}</td>
                    <td>
                      <span
                        className="es-status"
                        style={{
                          color: s.color,
                          background: s.bg,
                        }}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="es-date">{item.submitted_at || '—'}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(item)}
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
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}