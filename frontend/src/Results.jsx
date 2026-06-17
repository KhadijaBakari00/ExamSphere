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

// ── Answer Review Modal (fixed) ──────────────────────────────────
function AnswerReviewModal({ student, examId, passingGrade, onClose }) {
  const [answers, setAnswers] = useState([])
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Student object MUST contain submission_id
    const sId = student.student_id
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
        // Use the correct endpoint – make sure get_student_answers.php exists in backend/teacher/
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

  const studentName = student.first_name + ' ' + student.last_name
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

// ── Photo Viewer Modal (unchanged) ───────────────────────────────
function PhotoViewerModal({ student, examId, onClose }) {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${BASE}/teacher/get_exam_photos.php?exam_id=${examId}&student_id=${student.student_id}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setPhotos(d.photos || [])
      })
      .finally(() => setLoading(false))
  }, [examId, student])

  const studentName = student.first_name + ' ' + student.last_name

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 101,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--bg-card)', borderRadius: 16, padding: '24px 28px',
        maxHeight: '85vh', overflowY: 'auto', width: 600, maxWidth: '90%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
            Exam Photos — {studentName}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>

        {loading ? (
          <div className="es-loading"><div className="es-spinner" /> Loading photos</div>
        ) : photos.length === 0 ? (
          <div className="es-empty">No photos captured for this exam.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {photos.map((photo, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <img src={photo.url} alt={`Capture at ${photo.captured_at}`}
                  style={{ width: '100%', borderRadius: 10, border: '1px solid var(--border)' }} />
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  Captured: {new Date(photo.captured_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main Results Component ────────────────────────────────────
export default function Results() {
  const navigate    = useNavigate()
  const teacherId   = localStorage.getItem('user_id')
  const firstName   = localStorage.getItem('first_name') || 'Teacher'
  const [exams,     setExams]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [selected,  setSelected]  = useState(null)
  const [results,   setResults]   = useState([])
  const [resLoading, setResLoading] = useState(false)

  const [reviewStudent, setReviewStudent] = useState(null)
  const [photoStudent,  setPhotoStudent]  = useState(null)

  useEffect(() => {
    fetch(`${BASE}/teacher/get_teacher_exams.php?teacher_id=${teacherId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setExams(d.exams || [])
        else setExams([])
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

  const selectedExam = exams.find(e => e.exam_id === selected)
  const passingGrade = selectedExam?.passing_grade ?? 50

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
                <button onClick={() => { setSelected(null); setReviewStudent(null); setPhotoStudent(null); }} style={{
                  background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer',
                  fontWeight: 600, fontSize: 14, marginBottom: 8, alignSelf: 'flex-start',
                }}>← Back to exams list</button>

                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Results for: {selectedExam?.title}</span>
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
                          <th>Result</th>
                          <th>Submitted</th>
                          <th>Actions</th>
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
                              <td><ScoreBadge pct={pct} /></td>
                              <td>
                                <span style={{ color: passed ? '#10b981' : '#ef4444', fontWeight: 600, fontSize: 13 }}>
                                  {passed ? 'Pass' : 'Fail'}
                                </span>
                              </td>
                              <td className="es-date">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString('en-GB') : '—'}</td>
                              <td>
                                <div style={{ display: 'flex', gap: 8 }}>
                                  <button onClick={() => setReviewStudent(r)}
                                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                    Answers
                                  </button>
                                  <button onClick={() => setPhotoStudent(r)}
                                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--purple)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                    Photos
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
              </>
            ) : (
              <div className="es-card">
                <div className="es-card-header"><span className="es-card-title">Your Exams</span></div>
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
                          <td className="es-date" style={{ textTransform:'capitalize' }}>{exam.status}</td>
                          <td>
                            <button onClick={() => loadResults(exam.exam_id)} className="es-btn-start">View Results</button>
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

      {reviewStudent && (
        <AnswerReviewModal
          student={reviewStudent}
          examId={selected}
          passingGrade={passingGrade}
          onClose={() => setReviewStudent(null)}
        />
      )}

      {photoStudent && (
        <PhotoViewerModal
          student={photoStudent}
          examId={selected}
          onClose={() => setPhotoStudent(null)}
        />
      )}
    </div>
  )
}