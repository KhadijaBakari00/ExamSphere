import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

function ExamComplete() {
  const navigate    = useNavigate()
  const { examId }  = useParams()

  const score      = parseInt(localStorage.getItem('last_score')      || '0')
  const total      = parseInt(localStorage.getItem('last_total')      || '0')
  const percentage = parseFloat(localStorage.getItem('last_percentage') || '0')
  const examTitle  = localStorage.getItem('last_exam_title') || 'Exam'
  const firstName  = localStorage.getItem('first_name')      || 'Student'
  const studentNum = localStorage.getItem('student_number')  || '—'

  const getGrade = (pct) => {
    if (pct >= 90) return { label: 'A',  color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: '#10b981', message: 'Outstanding work!' }
    if (pct >= 80) return { label: 'B',  color: '#1d4ed8', bg: 'rgba(29,78,216,0.08)',  border: '#1d4ed8', message: 'Great job!' }
    if (pct >= 70) return { label: 'C',  color: '#eab308', bg: 'rgba(234,179,8,0.08)',  border: '#eab308', message: 'Good effort!' }
    if (pct >= 60) return { label: 'D',  color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: '#f97316', message: 'Keep practicing.' }
    return           { label: 'F',  color: '#ef4444', bg: 'rgba(239,68,68,0.08)',       border: '#ef4444', message: 'Don\'t give up.' }
  }

  const grade = getGrade(percentage)

  React.useEffect(() => {
    return () => {
      localStorage.removeItem('submission_id')
      localStorage.removeItem('last_score')
      localStorage.removeItem('last_total')
      localStorage.removeItem('last_percentage')
      localStorage.removeItem('last_exam_title')
    }
  }, [])

  return (
    <div className="dashboard-app">
      <div style={{
        minHeight: '100vh', background: 'var(--bg)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '24px', fontFamily: "'DM Sans', sans-serif"
      }}>
        <div style={{ width: '100%', maxWidth: 480 }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28, justifyContent: 'center' }}>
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

          {/* Main result card */}
          <div style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-soft)', boxShadow: 'var(--shadow-card)',
            overflow: 'hidden'
          }}>

            {/* Header */}
            <div style={{
              background: 'var(--sidebar-bg)', padding: '28px 32px 24px',
              textAlign: 'center', color: 'white'
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <Icon.Success style={{ width: 28, height: 28, stroke: 'white', strokeWidth: 2.5 }} />
              </div>
              <h1 style={{
                fontSize: 20, fontWeight: 700, color: 'white',
                fontFamily: "'Outfit', sans-serif", marginBottom: 4
              }}>
                Exam Submitted
              </h1>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{examTitle}</p>
            </div>

            <div style={{ padding: '28px 32px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

              {/* Score display */}
              <div style={{
                borderRadius: 16, border: `2px solid ${grade.border}`,
                padding: '24px 20px', textAlign: 'center',
                background: grade.bg
              }}>
                <div style={{
                  fontSize: 48, fontWeight: 800, color: grade.color,
                  fontFamily: "'Outfit', sans-serif", lineHeight: 1, marginBottom: 8
                }}>
                  {percentage.toFixed(0)}%
                </div>
                <div style={{
                  fontSize: 20, fontWeight: 700, color: grade.color,
                  fontFamily: "'Outfit', sans-serif", marginBottom: 4
                }}>
                  Grade {grade.label}
                </div>
                <p style={{ fontSize: 14, color: grade.color, fontWeight: 500 }}>
                  {grade.message}
                </p>
                <p style={{ fontSize: 13, color: 'var(--text-sub)', marginTop: 8 }}>
                  {score} / {total} points
                </p>
              </div>

              {/* Student identity stamp */}
              <div style={{
                background: 'var(--bg)', borderRadius: 14,
                padding: '16px 20px', border: '1px solid var(--border-soft)'
              }}>
                <p style={{
                  fontSize: 11, fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12
                }}>
                  Submission Details
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: 'var(--text)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Student</span>
                    <span style={{ fontWeight: 600 }}>{firstName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Student No.</span>
                    <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{studentNum}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Submitted</span>
                    <span style={{ fontWeight: 600 }}>
                      {new Date().toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Exam</span>
                    <span style={{ fontWeight: 600 }}>{examTitle}</span>
                  </div>
                </div>
              </div>

              {/* Back to Dashboard button */}
              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  width: '100%', padding: '14px 0', borderRadius: 14,
                  background: 'var(--accent)', color: 'white', border: 'none',
                  fontSize: 14, fontWeight: 700,
                  fontFamily: "'DM Sans', sans-serif",
                  cursor: 'pointer',
                  transition: 'opacity 0.15s'
                }}
              >
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* Footer note */}
          <p style={{
            textAlign: 'center', fontSize: 12, color: 'var(--text-muted)',
            marginTop: 16
          }}>
            Your results have been recorded and sent to your teacher.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ExamComplete
