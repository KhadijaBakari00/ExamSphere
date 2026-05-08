import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Icon } from '../Icons'
import '../Dashboard.css'

const BASE = 'http://localhost/ExamSphere/backend'

export default function AdminResults() {
  const location = useLocation()
  const preselectedId = location.state?.examId || null

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(preselectedId)
  const [results, setResults] = useState([])
  const [resLoading, setResLoading] = useState(false)

  useEffect(() => {
    fetch(`${BASE}/admin/get_exams.php`)
      .then(r => r.json())
      .then(d => {
        setExams(Array.isArray(d) ? d : [])
        if (preselectedId) loadResults(preselectedId)
      })
      .finally(() => setLoading(false))
  }, [])

  const loadResults = async (examId) => {
    setResLoading(true)
    setSelected(examId)
    try {
      const res = await fetch(`${BASE}/admin/get_exam_results.php?exam_id=${examId}`)
      const data = await res.json()
      setResults(Array.isArray(data) ? data : [])
    } catch { setResults([]) }
    setResLoading(false)
  }

  // ---- optional stat calculations (real data) ----
  const tableResults = selected ? results : []
  const avgScore = tableResults.length
    ? Math.round(tableResults.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / tableResults.length)
    : 0
  const passCount = tableResults.filter(r => parseFloat(r.percentage) >= 50).length
  const failCount = tableResults.length - passCount

  return (
    <div className="es-content">
      <h1 className="es-page-title">Exam Results</h1>
      <p className="es-page-sub">
        {selected
          ? `Results for: ${exams.find(e => e.exam_id === selected)?.title}`
          : 'Select an exam to view student scores.'}
      </p>

      {selected && (
        <>
          <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, marginBottom: 12 }}>
            ← Back to exam list
          </button>

          {/* Stat cards (show only when an exam is selected) */}
          <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="es-stat-card">
              <div className="es-stat-icon blue"><Icon.Results /></div>
              <div>
                <div className="es-stat-label">Submissions</div>
                <div className="es-stat-value">{tableResults.length}</div>
              </div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon purple"><Icon.Score /></div>
              <div>
                <div className="es-stat-label">Average</div>
                <div className="es-stat-value">{avgScore}<span>%</span></div>
              </div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon green"><Icon.Success /></div>
              <div>
                <div className="es-stat-label">Passed</div>
                <div className="es-stat-value">{passCount}</div>
              </div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon red" style={{ background: 'rgba(239,68,68,0.10)' }}>
                <Icon.Error />
              </div>
              <div>
                <div className="es-stat-label">Failed</div>
                <div className="es-stat-value" style={{ color: '#ef4444' }}>{failCount}</div>
              </div>
            </div>
          </div>
        </>
      )}

      {selected ? (
        <div className="es-card">
          <div className="es-card-header"><span className="es-card-title">Student Scores</span></div>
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
                    <td>
                      <span className="es-score-badge" style={{
                        color: parseFloat(r.percentage) >= 50 ? '#10b981' : '#ef4444',
                        background: parseFloat(r.percentage) >= 50 ? 'rgba(16,185,129,0.10)' : 'rgba(239,68,68,0.10)'
                      }}>
                        {parseFloat(r.percentage || 0).toFixed(1)}%
                      </span>
                    </td>
                    <td className="es-date">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString('en-GB') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="es-card">
          <div className="es-card-header"><span className="es-card-title">All Exams</span></div>
          {loading ? (
            <div className="es-loading"><div className="es-spinner" /> Loading</div>
          ) : exams.length === 0 ? (
            <div className="es-empty">No exams found.</div>
          ) : (
            <table className="es-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {exams.map(exam => (
                  <tr key={exam.exam_id}>
                    <td className="es-exam-name">{exam.title}</td>
                    <td className="es-date">{exam.subject}</td>
                    <td className="es-date">{exam.teacher_name}</td>
                    <td><button onClick={() => loadResults(exam.exam_id)} className="es-btn-start">View Results</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
