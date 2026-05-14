import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Icon } from '../Icons'
import '../Dashboard.css'

const BASE = 'http://localhost/ExamSphere/backend'

// ── Answer Review Modal (Admin version – same as teacher but with correct endpoint) ──
function AnswerReviewModal({ student, examId, passingGrade, onClose }) {
  const [answers, setAnswers] = useState([])
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const sId = student.student_id || student.id || student.user_id
    const subId = student.submission_id

    if (!sId || !examId) {
      setError('Missing student or exam information.')
      setLoading(false)
      return
    }

    if (!subId) {
      setError('No submission ID found for this student. They may not have submitted the exam.')
      setLoading(false)
      return
    }

    const fetchAll = async () => {
      setLoading(true)
      setError(null)
      try {
        // Admin uses the same endpoint as teacher – ensure the file exists in backend/teacher/ or backend/admin/
        const [ansRes, photoRes] = await Promise.all([
          fetch(`${BASE}/teacher/get_student_answers.php?submission_id=${subId}`),
          fetch(`${BASE}/teacher/get_exam_photos.php?submission_id=${subId}`)
        ])

        const ansData = await ansRes.json()
        const photoData = await photoRes.json()

        if (ansData.success) {
          setAnswers(ansData.answers || [])
        } else {
          setError(ansData.message || 'Failed to load answers.')
          setAnswers([])
        }

        if (photoData.success) setPhotos(photoData.photos || [])
      } catch (err) {
        console.error(err)
        setError('Network error while fetching data.')
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [examId, student])

  const studentName = student.name || (student.first_name + ' ' + student.last_name)
  const pct = parseFloat(student.percentage || 0)
  const passed = pct >= passingGrade

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--bg-card)', borderRadius: 20, padding: '28px 32px',
        maxHeight: '90vh', overflowY: 'auto', width: 850, maxWidth: '95%',
        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
        border: '1px solid var(--border)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, borderBottom: '1px solid var(--border-soft)', paddingBottom: 20 }}>
          <div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>
              {studentName}
            </h2>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <span className="es-score-badge" style={{
                color: passed ? '#10b981' : '#ef4444',
                background: passed ? 'rgba(16,185,129,0.10)' : 'rgba(239,68,68,0.10)',
                fontSize: 14, padding: '4px 12px'
              }}>
                {pct.toFixed(1)}% — {passed ? 'Passed' : 'Failed'}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Icon.Error style={{ width: 14, height: 14 }} />
                {student.violations || 0} violations logged
              </span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-hover)', border: 'none', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: 20 }}>×</span>
          </button>
        </div>

        {loading ? (
          <div className="es-loading" style={{ height: 300 }}><div className="es-spinner" /> Loading answers...</div>
        ) : error ? (
          <div className="es-empty" style={{ color: '#ef4444' }}>{error}</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: photos.length > 0 ? '1fr 240px' : '1fr', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Question Review</h3>
              {answers.length === 0 ? (
                <div className="es-empty">No answer data available.</div>
              ) : (
                answers.map((ans, idx) => (
                  <div key={idx} style={{
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    padding: '16px',
                    background: ans.student_correct ? 'rgba(16,185,129,0.02)' : 'rgba(239,68,68,0.02)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 13 }}>Q{idx+1}.</span>
                      <span style={{ fontSize: 14, color: 'var(--text)', fontWeight: 600 }}>{ans.question_text}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', background: 'var(--bg-hover)', padding: '2px 8px', borderRadius: 4 }}>{ans.points} pts</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginLeft: 24 }}>
                      <div style={{ fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', width: 80 }}>Student:</span>
                        <span style={{ fontWeight: 600, color: ans.student_correct ? '#10b981' : '#ef4444' }}>
                          {ans.student_label}. {ans.student_answer}
                        </span>
                        {ans.student_correct ? <Icon.Success style={{ width: 14, height: 14, color: '#10b981' }} /> : <Icon.Error style={{ width: 14, height: 14, color: '#ef4444' }} />}
                      </div>
                      {!ans.student_correct && (
                        <div style={{ fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', width: 80 }}>Correct:</span>
                          <span style={{ fontWeight: 600, color: '#10b981' }}>
                            {ans.correct_label}. {ans.correct_answer}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {photos.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Proctoring Photos</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {photos.map((p, i) => (
                    <div key={i} style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--bg)' }}>
                      <img 
                        src={`http://localhost/ExamSphere/backend/${p.photo_path}`} 
                        alt={`Proctor ${i}`} 
                        style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
                        onError={(e) => e.target.src = 'https://via.placeholder.com/200x140?text=Image+Not+Found'}
                      />
                      <div style={{ padding: '8px 12px', fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textAlign: 'center', background: 'var(--bg-hover)' }}>
                        Captured at {new Date(p.captured_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main AdminResults Component ────────────────────────────────
export default function AdminResults() {
  const location = useLocation()
  const preselectedId = location.state?.examId || null

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(preselectedId)
  const [results, setResults] = useState([])
  const [resLoading, setResLoading] = useState(false)
  const [reviewStudent, setReviewStudent] = useState(null)

  useEffect(() => {
    fetch(`${BASE}/admin/get_exams.php`)
      .then(r => r.json())
      .then(d => {
        setExams(Array.isArray(d) ? d : [])
        if (preselectedId) loadResults(preselectedId)
      })
      .finally(() => setLoading(false))
  }, [preselectedId])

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

  const tableResults = selected ? results : []
  const avgScore = tableResults.length
    ? Math.round(tableResults.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / tableResults.length)
    : 0

  const selectedExam = exams.find(e => e.exam_id === selected)
  const passingGrade = selectedExam?.passing_grade ?? 50
  const passCount = tableResults.filter(r => parseFloat(r.percentage) >= passingGrade).length
  const failCount = tableResults.length - passCount

  return (
    <div className="es-content">
      <h1 className="es-page-title">Exam Results</h1>
      <p className="es-page-sub">
        {selected
          ? `Results for: ${selectedExam?.title}`
          : 'Select an exam to view student scores.'}
      </p>

      {selected && (
        <>
          <button onClick={() => { setSelected(null); setReviewStudent(null); }} style={{ background:'none', border:'none', color:'var(--accent)', cursor:'pointer', fontWeight:600, marginBottom:12 }}>
            ← Back to exam list
          </button>

          <div className="es-stats" style={{ gridTemplateColumns:'repeat(4, 1fr)' }}>
            <div className="es-stat-card">
              <div className="es-stat-icon blue"><Icon.Results /></div>
              <div><div className="es-stat-label">Submissions</div><div className="es-stat-value">{tableResults.length}</div></div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon purple"><Icon.Score /></div>
              <div><div className="es-stat-label">Average</div><div className="es-stat-value">{avgScore}<span>%</span></div></div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon green"><Icon.Success /></div>
              <div><div className="es-stat-label">Passed</div><div className="es-stat-value">{passCount}</div></div>
            </div>
            <div className="es-stat-card">
              <div className="es-stat-icon red" style={{ background:'rgba(239,68,68,0.10)' }}><Icon.Error /></div>
              <div><div className="es-stat-label">Failed</div><div className="es-stat-value" style={{ color:'#ef4444' }}>{failCount}</div></div>
            </div>
          </div>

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
                    <th>Result</th>
                    <th>Submitted</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => {
                    const pct = parseFloat(r.percentage || 0)
                    const passed = pct >= passingGrade
                    return (
                      <tr key={i}>
                        <td className="es-exam-name">{r.first_name} {r.last_name}</td>
                        <td className="es-date" style={{ fontFamily:'monospace' }}>{r.student_number}</td>
                        <td className="es-date">{r.email}</td>
                        <td>
                          <span className="es-score-badge" style={{
                            color: pct >= 50 ? '#10b981' : '#ef4444',
                            background: pct >= 50 ? 'rgba(16,185,129,0.10)' : 'rgba(239,68,68,0.10)'
                          }}>{pct.toFixed(1)}%</span>
                        </td>
                        <td>
                          <span style={{ color: passed ? '#10b981' : '#ef4444', fontWeight:600, fontSize:13 }}>
                            {passed ? 'Pass' : 'Fail'}
                          </span>
                        </td>
                        <td className="es-date">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString('en-GB') : '—'}</td>
                        <td>
                          <button
                            onClick={() => setReviewStudent(r)}
                            style={{
                              fontSize: 12, fontWeight: 600, color: 'var(--accent)',
                              background: 'none', border: 'none', cursor: 'pointer',
                            }}
                          >
                            View Answers
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {!selected && (
        <div className="es-card">
          <div className="es-card-header"><span className="es-card-title">All Exams</span></div>
          {loading ? (
            <div className="es-loading"><div className="es-spinner" /> Loading</div>
          ) : exams.length === 0 ? (
            <div className="es-empty">No exams found.</div>
          ) : (
            <table className="es-table">
              <thead><tr><th>Title</th><th>Subject</th><th>Teacher</th><th></th></tr></thead>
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

      {reviewStudent && (
        <AnswerReviewModal
          student={reviewStudent}
          examId={selected}
          passingGrade={passingGrade}
          onClose={() => setReviewStudent(null)}
        />
      )}
    </div>
  )
}