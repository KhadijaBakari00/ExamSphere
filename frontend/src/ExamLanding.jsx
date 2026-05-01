import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

function ExamLanding() {
  const { examId } = useParams()
  const navigate   = useNavigate()

  const [exam, setExam]         = useState(null)
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(true)
  const [starting, setStarting] = useState(false)
  const [fetchErr, setFetchErr] = useState('')

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const res  = await fetch(`http://localhost/ExamSphere/backend/exam/get_exam.php?exam_id=${examId}`)
        const data = await res.json()
        if (data.success) {
          setExam(data.exam)
        } else {
          setFetchErr(data.message || 'Exam not found.')
        }
      } catch {
        setFetchErr('Could not connect to server.')
      } finally {
        setLoading(false)
      }
    }
    fetchExam()
  }, [examId])

  const handleStart = async () => {
    if (!password.trim()) { setError('Please enter the exam password.'); return }
    setError('')
    setStarting(true)

    try {
      const controller = new AbortController()
      const timeout    = setTimeout(() => controller.abort(), 10000)

      const res = await fetch('http://localhost/ExamSphere/backend/exam/start_exam.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify({
          exam_id:    parseInt(examId),
          student_id: parseInt(localStorage.getItem('user_id')),
          password,
        }),
      })
      clearTimeout(timeout)

      const data = await res.json()

      if (data.success) {
        localStorage.setItem('submission_id', data.submission_id)
        navigate(`/exam/${examId}/session`)
      } else {
        setError(data.message || 'Could not start exam.')
      }
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Request timed out.' : 'Could not connect to server.')
    }

    setStarting(false)
  }

  if (loading) return (
    <div className="dashboard-app">
      <div style={{
        minHeight: '100vh', background: 'var(--bg)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'DM Sans', sans-serif"
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading exam details…</p>
      </div>
    </div>
  )

  if (fetchErr) return (
    <div className="dashboard-app">
      <div style={{
        minHeight: '100vh', background: 'var(--bg)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'DM Sans', sans-serif"
      }}>
        <div style={{
          background: 'var(--bg-card)', borderRadius: 18,
          padding: '32px 40px', textAlign: 'center',
          boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-soft)'
        }}>
          <p style={{ color: 'var(--red)', fontWeight: 600, marginBottom: 12 }}>{fetchErr}</p>
          <button onClick={() => navigate('/dashboard')}
            style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )

  const studentFirstName = localStorage.getItem('first_name') || 'Student'
  const studentNum = localStorage.getItem('student_number')
  const studentLabel = studentNum ? `Student #${studentNum}` : 'Student'
  const totalPoints = exam?.questions?.reduce((sum, q) => sum + q.points, 0) || 0

  return (
    <div className="dashboard-app">
      <div style={{
        minHeight: '100vh', background: 'var(--bg)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '24px', fontFamily: "'DM Sans', sans-serif"
      }}>

        <div style={{ width: '100%', maxWidth: 560 }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32, justifyContent: 'center' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9,
              background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Icon.ExamSphere style={{ width: 18, height: 18, color: 'white' }} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--text)', fontFamily: "'Outfit', sans-serif" }}>
              Exam<span style={{ color: 'var(--accent)' }}>Sphere</span>
            </span>
          </div>

          {/* Main card */}
          <div style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-soft)', boxShadow: 'var(--shadow-card)',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{
              background: 'var(--accent)', padding: '28px 32px 24px',
              color: 'white'
            }}>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8, marginBottom: 6 }}>
                You are about to start
              </p>
              <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Outfit', sans-serif", lineHeight: 1.3 }}>
                {exam.title}
              </h1>
              {exam.subject && (
                <span style={{
                  display: 'inline-block', marginTop: 12,
                  background: 'rgba(255,255,255,0.15)', borderRadius: 20,
                  padding: '4px 14px', fontSize: 12, fontWeight: 600,
                  color: 'rgba(255,255,255,0.9)'
                }}>
                  {exam.subject}
                </span>
              )}
            </div>

            <div style={{ padding: '28px 32px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {[
                  { label: 'Questions',  value: exam.question_count || '—' },
                  { label: 'Duration',   value: `${exam.duration_minutes} min` },
                  { label: 'Total Score', value: `${totalPoints} pts` },
                ].map(stat => (
                  <div key={stat.label} style={{
                    background: 'var(--bg)', borderRadius: 12,
                    padding: '14px 8px', textAlign: 'center',
                    border: '1px solid var(--border-soft)'
                  }}>
                    <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', fontFamily: "'Outfit', sans-serif" }}>{stat.value}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Instructions */}
              {exam.description && (
                <div style={{
                  background: 'var(--amber-soft)', border: '1px solid rgba(245,158,11,0.2)',
                  borderRadius: 14, padding: '16px 18px'
                }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>
                    Instructions
                  </p>
                  <p style={{ fontSize: 13.5, color: '#92400e', lineHeight: 1.6 }}>{exam.description}</p>
                </div>
              )}

              {/* One Attempt Warning */}
              <div style={{
                background: 'var(--red-soft)', border: '1px solid rgba(239,68,68,0.15)',
                borderRadius: 14, padding: '16px 18px', display: 'flex', gap: 14
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--red)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 14, flexShrink: 0
                }}>!</div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>
                    One Attempt Only
                  </p>
                  <p style={{ fontSize: 13.5, color: '#b91c1c', lineHeight: 1.6 }}>
                    Clicking <strong>Proceed to Exam</strong> locks your session. Refreshing or
                    closing the tab will count as a submission. You cannot retake this exam.
                  </p>
                </div>
              </div>

              {/* Password field */}
              <div>
                <label style={{
                  fontSize: 13, fontWeight: 600, color: 'var(--text-sub)',
                  display: 'block', marginBottom: 8
                }}>
                  Exam Access Password
                </label>
                <input
                  type="password"
                  placeholder="Enter the password provided by your teacher"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && handleStart()}
                  style={{
                    width: '100%', padding: '12px 16px',
                    borderRadius: 12, border: `1.5px solid ${error ? 'var(--red)' : 'var(--border)'}`,
                    background: 'var(--bg)', color: 'var(--text)',
                    fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                    outline: 'none',
                    boxShadow: error ? '0 0 0 3px rgba(239,68,68,0.1)' : 'none',
                    transition: 'border-color 0.15s, box-shadow 0.15s'
                  }}
                />
                {error && <p style={{ color: 'var(--red)', fontSize: 12, marginTop: 6 }}>{error}</p>}
              </div>

              {/* Student identity */}
              <div style={{
                background: 'var(--accent-soft)', border: '1px solid var(--accent-mid)',
                borderRadius: 14, padding: '14px 18px',
                display: 'flex', alignItems: 'center', gap: 14
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--accent)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700, flexShrink: 0,
                  fontFamily: "'Outfit', sans-serif"
                }}>
                  {studentFirstName[0]}
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>
                    {studentFirstName} — {studentLabel}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    This exam will be submitted under your identity
                  </p>
                </div>
              </div>

              {/* Proceed button */}
              <button
                onClick={handleStart}
                disabled={starting || !password.trim()}
                style={{
                  width: '100%', padding: '14px 0', borderRadius: 14,
                  background: starting ? 'var(--accent-soft)' : 'var(--accent)',
                  color: 'white', border: 'none',
                  fontSize: 14, fontWeight: 700,
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: starting ? 'not-allowed' : 'pointer',
                  opacity: starting ? 0.7 : 1,
                  transition: 'opacity 0.15s'
                }}
              >
                {starting ? 'Starting exam…' : 'Proceed to Exam'}
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  background: 'none', border: 'none',
                  color: 'var(--text-muted)', fontSize: 13,
                  fontWeight: 500, cursor: 'pointer',
                  textAlign: 'center', width: '100%'
                }}
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExamLanding
