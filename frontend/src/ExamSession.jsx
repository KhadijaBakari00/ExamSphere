import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const OPTION_LABELS = ['A', 'B', 'C', 'D']
const BASE = 'http://localhost/ExamSphere/backend'

// ── Anti-cheat config ─────────────────────────────────────────
const MAX_VIOLATIONS = 5   // auto-submit after this many tab switches

// ── Proctoring status indicator ───────────────────────────────
function ProctoringBadge({ faceStatus, violations }) {
  const statusMap = {
    checking:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b', label: 'Checking camera…'    },
    active:      { color: '#10b981', bg: 'rgba(16,185,129,0.10)', dot: '#10b981', label: 'Proctored'            },
    no_face:     { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  dot: '#ef4444', label: 'Face not detected'    },
    multiple:    { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  dot: '#ef4444', label: 'Multiple faces'       },
    unavailable: { color: '#6b7280', bg: 'rgba(107,114,128,0.10)', dot: '#6b7280', label: 'No camera'          },
  }
  const s = statusMap[faceStatus] || statusMap.unavailable

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '5px 12px', borderRadius: 20,
      background: s.bg, border: `1px solid ${s.color}22`,
      fontSize: 12, fontWeight: 600, color: s.color,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Pulsing dot */}
      <span style={{ position: 'relative', width: 8, height: 8, flexShrink: 0 }}>
        <span style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: s.dot,
          animation: faceStatus === 'active' ? 'proc-pulse 2s infinite' : 'none',
        }} />
      </span>
      {s.label}
      {violations > 0 && (
        <span style={{
          marginLeft: 4, background: '#ef4444', color: 'white',
          fontSize: 10, fontWeight: 700, borderRadius: '50%',
          width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{violations}</span>
      )}
    </div>
  )
}

// ── Violation warning overlay ─────────────────────────────────
function ViolationWarning({ type, count, max, onDismiss }) {
  const msgs = {
    tab:      { title: 'Tab Switch Detected',       body: 'Leaving the exam tab is not allowed. This incident has been recorded.', icon: '⚠' },
    blur:     { title: 'Window Focus Lost',         body: 'You switched away from this window. Stay on the exam at all times.',    icon: '⚠' },
    copy:     { title: 'Copy Attempt Blocked',      body: 'Copying exam content is not permitted.',                                 icon: '🚫' },
    devtools: { title: 'Developer Tools Detected',  body: 'Opening browser tools during an exam is not allowed.',                  icon: '🚫' },
    face:     { title: 'Face Not Detected',         body: 'Please ensure your face is visible to the camera.',                    icon: '📷' },
    fullscreen: { title: 'Fullscreen Required',     body: 'The exam must be taken in fullscreen mode. Click below to continue.',  icon: '⛶' },
  }
  const m = msgs[type] || msgs.tab

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{
        background: 'white', borderRadius: 18, padding: '36px 40px',
        maxWidth: 420, width: '90%', textAlign: 'center',
        boxShadow: '0 24px 64px rgba(0,0,0,0.25)',
        border: '1px solid rgba(239,68,68,0.15)',
      }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>{m.icon}</div>
        <h2 style={{
          fontSize: 18, fontWeight: 700, color: '#0f172a',
          marginBottom: 10, fontFamily: "'Outfit', sans-serif",
        }}>{m.title}</h2>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>
          {m.body}
        </p>
        <div style={{
          background: '#fef2f2', borderRadius: 10, padding: '10px 16px',
          marginBottom: 24, fontSize: 13, color: '#dc2626', fontWeight: 600,
        }}>
          Violation {count} of {max} — {max - count} remaining before auto-submit
        </div>
        <button onClick={onDismiss} style={{
          background: '#1d4ed8', color: 'white', border: 'none',
          padding: '12px 32px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          cursor: 'pointer', width: '100%',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {type === 'fullscreen' ? 'Enter Fullscreen & Continue' : 'I understand — return to exam'}
        </button>
      </div>
    </div>
  )
}

// ── Wandering eye component ───────────────────────────────────
function WanderingEye() {
  const eyeRef  = useRef(null)
  const posRef  = useRef({ x: 0, y: 0 })
  const [pos,   setPos]   = useState({ x: 0, y: 0 })
  const [pupil, setPupil] = useState({ x: 0, y: 0 })

  // Wander around the screen slowly
  useEffect(() => {
    const wander = () => {
      const nx = Math.random() * (window.innerWidth - 80)
      const ny = Math.random() * (window.innerHeight - 80)
      posRef.current = { x: nx, y: ny }
      setPos({ x: nx, y: ny })
    }
    wander()
    const id = setInterval(wander, 3000 + Math.random() * 2000)
    return () => clearInterval(id)
  }, [])

  // Pupil tracks mouse
  useEffect(() => {
    const onMove = (e) => {
      const rect = eyeRef.current?.getBoundingClientRect()
      if (!rect) return
      const cx = rect.left + rect.width / 2
      const cy = rect.top  + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const angle = Math.atan2(dy, dx)
      const dist  = Math.min(Math.hypot(dx, dy), 9)
      setPupil({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div ref={eyeRef} style={{
      position: 'fixed',
      left: pos.x, top: pos.y,
      zIndex: 1000, pointerEvents: 'none',
      transition: 'left 2.5s cubic-bezier(.4,0,.2,1), top 2.5s cubic-bezier(.4,0,.2,1)',
    }}>
      {/* Eye outer */}
      <div style={{
        width: 40, height: 28, background: 'white',
        borderRadius: '50%', border: '1.5px solid #cbd5e1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
        overflow: 'hidden', position: 'relative',
      }}>
        {/* Iris */}
        <div style={{
          width: 16, height: 16, borderRadius: '50%',
          background: '#1d4ed8',
          transform: `translate(${pupil.x}px, ${pupil.y}px)`,
          transition: 'transform 0.08s linear',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {/* Pupil */}
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#0f172a' }} />
        </div>
        {/* Glint */}
        <div style={{
          position: 'absolute', top: 5, left: 10,
          width: 5, height: 5, borderRadius: '50%',
          background: 'rgba(255,255,255,0.9)',
          pointerEvents: 'none',
        }} />
      </div>
      {/* "AI Proctor" label */}
      <div style={{
        textAlign: 'center', marginTop: 3,
        fontSize: 8, fontWeight: 700, color: '#94a3b8',
        letterSpacing: 0.5, fontFamily: "'DM Sans', sans-serif",
        textTransform: 'uppercase',
      }}>
        AI Proctor
      </div>
    </div>
  )
}

// ── Main ExamSession ──────────────────────────────────────────
function ExamSession() {
  const { examId } = useParams()
  const navigate   = useNavigate()
  const timerRef   = useRef(null)
  const submitRef  = useRef(false)
  const faceRef    = useRef(null)
  const faceTimer  = useRef(null)
  const videoRef   = useRef(null)

  const [exam,           setExam]          = useState(null)
  const [questions,      setQuestions]     = useState([])
  const [currentIndex,   setCurrentIndex]  = useState(0)
  const [answers,        setAnswers]       = useState({})
  const [timeLeft,       setTimeLeft]      = useState(0)
  const [loading,        setLoading]       = useState(true)
  const [submitting,     setSubmitting]    = useState(false)
  const [fetchErr,       setFetchErr]      = useState('')

  // Anti-cheat state
  const [violations,     setViolations]    = useState(0)
  const [warningType,    setWarningType]   = useState(null)
  const [faceStatus,     setFaceStatus]    = useState('checking') // checking | active | no_face | multiple | unavailable
  const [isFullscreen,   setIsFullscreen]  = useState(false)
  const violationsRef = useRef(0)

  const submissionId = localStorage.getItem('submission_id')
  const studentId    = localStorage.getItem('user_id')

  // ── Fetch exam ────────────────────────────────────────────────
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const res  = await fetch(`${BASE}/exam/get_exam.php?exam_id=${examId}&include_questions=1`)
        const data = await res.json()
        if (data.success) {
          setExam(data.exam)
          setQuestions(data.questions || [])
          setTimeLeft((data.exam.duration_minutes || 30) * 60)
        } else {
          setFetchErr(data.message || 'Could not load exam.')
        }
      } catch {
        setFetchErr('Could not connect to server.')
      } finally {
        setLoading(false)
      }
    }
    fetchExam()
  }, [examId])

  // ── Enter fullscreen on load ──────────────────────────────────
  useEffect(() => {
    if (loading) return
    const requestFS = async () => {
      try {
        await document.documentElement.requestFullscreen()
        setIsFullscreen(true)
      } catch {
        setWarningType('fullscreen')
      }
    }
    requestFS()

    const onFSChange = () => {
      const inFS = !!document.fullscreenElement
      setIsFullscreen(inFS)
      if (!inFS && !submitRef.current) {
        addViolation('fullscreen')
      }
    }
    document.addEventListener('fullscreenchange', onFSChange)
    return () => document.removeEventListener('fullscreenchange', onFSChange)
  }, [loading])

  // ── Tab / visibility detection ────────────────────────────────
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden && !submitRef.current) {
        addViolation('tab')
      }
    }
    const onBlur = () => {
      if (!submitRef.current) addViolation('blur')
    }
    document.addEventListener('visibilitychange', onVisChange)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('visibilitychange', onVisChange)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  // ── Block copy / paste / right-click / keyboard shortcuts ─────
  useEffect(() => {
    const blockCopy = (e) => {
      e.preventDefault()
      addViolation('copy')
    }
    const blockContext = (e) => e.preventDefault()
    const blockKeys = (e) => {
      // Block: F12, Ctrl+Shift+I/J/C/U, Ctrl+U, Alt+Tab (best effort)
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key.toUpperCase())) ||
        (e.ctrlKey && e.key.toUpperCase() === 'U') ||
        (e.ctrlKey && e.key.toUpperCase() === 'C') ||
        (e.ctrlKey && e.key.toUpperCase() === 'V') ||
        (e.ctrlKey && e.key.toUpperCase() === 'A')
      ) {
        e.preventDefault()
        if (['C','V','A'].includes(e.key.toUpperCase()) && e.ctrlKey) addViolation('copy')
      }
    }
    document.addEventListener('copy',        blockCopy)
    document.addEventListener('cut',         blockCopy)
    document.addEventListener('contextmenu', blockContext)
    document.addEventListener('keydown',     blockKeys)
    return () => {
      document.removeEventListener('copy',        blockCopy)
      document.removeEventListener('cut',         blockCopy)
      document.removeEventListener('contextmenu', blockContext)
      document.removeEventListener('keydown',     blockKeys)
    }
  }, [])

  // ── DevTools detection (size heuristic) ───────────────────────
  useEffect(() => {
    const checkDevTools = () => {
      const threshold = 160
      if (
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold
      ) {
        addViolation('devtools')
      }
    }
    const id = setInterval(checkDevTools, 2000)
    return () => clearInterval(id)
  }, [])

  // ── Face detection via browser FaceDetector API ───────────────
  useEffect(() => {
    if (loading) return
    if (!('FaceDetector' in window)) {
      setFaceStatus('unavailable')
      return
    }

    let stream = null
    const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 })

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }

        faceTimer.current = setInterval(async () => {
          if (!videoRef.current || submitRef.current) return
          try {
            const faces = await detector.detect(videoRef.current)
            if (faces.length === 0) {
              setFaceStatus('no_face')
              // Only warn every 10s to avoid spam
              if (!faceRef.current) {
                faceRef.current = true
                addViolation('face')
                setTimeout(() => { faceRef.current = false }, 10000)
              }
            } else if (faces.length > 1) {
              setFaceStatus('multiple')
              if (!faceRef.current) {
                faceRef.current = true
                addViolation('face')
                setTimeout(() => { faceRef.current = false }, 10000)
              }
            } else {
              setFaceStatus('active')
              faceRef.current = false
            }
          } catch { setFaceStatus('unavailable') }
        }, 3000)

      } catch {
        setFaceStatus('unavailable')
      }
    }

    startCamera()
    return () => {
      clearInterval(faceTimer.current)
      if (stream) stream.getTracks().forEach(t => t.stop())
    }
  }, [loading])

  // ── Violation handler ─────────────────────────────────────────
  const addViolation = useCallback((type) => {
    if (submitRef.current) return
    violationsRef.current += 1
    setViolations(violationsRef.current)
    setWarningType(type)

    // Log to server (best effort)
    fetch(`${BASE}/log_violation.php`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submission_id: submissionId,
        student_id:    studentId,
        exam_id:       examId,
        type,
        count:         violationsRef.current,
      }),
    }).catch(() => {})

    // Auto-submit at max violations
    if (violationsRef.current >= MAX_VIOLATIONS) {
      setTimeout(() => handleSubmit(true), 1500)
    }
  }, [submissionId, studentId, examId])

  // ── Dismiss warning + re-enter fullscreen ─────────────────────
  const dismissWarning = async () => {
    if (warningType === 'fullscreen') {
      try { await document.documentElement.requestFullscreen() } catch {}
    }
    setWarningType(null)
  }

  // ── Countdown timer ───────────────────────────────────────────
  const handleAutoSubmit = useCallback(() => {
    if (!submitRef.current) handleSubmit(true)
  }, [])

  useEffect(() => {
    if (timeLeft <= 0 || loading) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleAutoSubmit(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [loading, handleAutoSubmit])

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  // ── Answer selection ──────────────────────────────────────────
  const handleSelectAnswer = (optionId) => {
    const qId = questions[currentIndex]?.question_id
    setAnswers(prev => ({ ...prev, [qId]: optionId }))
  }

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async (auto = false) => {
    if (submitRef.current) return
    if (!auto) {
      const unanswered = questions.filter(q => !answers[q.question_id]).length
      if (unanswered > 0) {
        if (!window.confirm(`You have ${unanswered} unanswered question${unanswered !== 1 ? 's' : ''}. Submit anyway?`)) return
      }
    }

    submitRef.current = true
    clearInterval(timerRef.current)
    clearInterval(faceTimer.current)
    setSubmitting(true)

    // Exit fullscreen gracefully
    if (document.fullscreenElement) {
      try { await document.exitFullscreen() } catch {}
    }

    const answersArray = questions.map(q => ({
      question_id:        q.question_id,
      selected_option_id: answers[q.question_id] || null,
    }))

    try {
      const res  = await fetch(`${BASE}/exam/submit_exam.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission_id: parseInt(submissionId),
          student_id:    parseInt(studentId),
          exam_id:       parseInt(examId),
          answers:       answersArray,
          violations:    violationsRef.current,
        }),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('last_score',      data.score)
        localStorage.setItem('last_total',       data.total_points)
        localStorage.setItem('last_percentage',  data.percentage)
        localStorage.setItem('last_exam_title',  exam?.title || '')
        navigate(`/student/exam/${examId}/complete`)
      } else {
        alert('Submission failed: ' + data.message)
        submitRef.current = false
        setSubmitting(false)
      }
    } catch {
      alert('Could not connect to server. Please try again.')
      submitRef.current = false
      setSubmitting(false)
    }
  }

  // ── Loading / error ───────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans',sans-serif" }}>
      <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading your exam…</p>
    </div>
  )

  if (fetchErr) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans',sans-serif" }}>
      <div style={{ background: 'white', borderRadius: 18, padding: '32px 40px', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <p style={{ color: '#ef4444', fontWeight: 600, marginBottom: 12 }}>⚠ {fetchErr}</p>
        <button onClick={() => navigate('/student/dashboard')} style={{ color: '#1d4ed8', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  const currentQuestion = questions[currentIndex]
  const answeredCount   = Object.keys(answers).length
  const allAnswered     = answeredCount === questions.length
  const timerColor      = timeLeft < 300 ? '#ef4444' : timeLeft < 600 ? '#f59e0b' : '#1d4ed8'

  // ── Time bar ──────────────────────────────────────────────────
  const totalSeconds = (exam?.duration_minutes || 30) * 60
  const timePercent  = (timeLeft / totalSeconds) * 100
  const barColor     = timeLeft < 300 ? '#ef4444' : timeLeft < 600 ? '#f59e0b' : '#1d4ed8'

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex', fontFamily: "'DM Sans', sans-serif", userSelect: 'none' }}>

      {/* Violation warning overlay */}
      {warningType && (
        <ViolationWarning
          type={warningType}
          count={violations}
          max={MAX_VIOLATIONS}
          onDismiss={dismissWarning}
        />
      )}

      {/* Wandering eye */}
      <WanderingEye />

      {/* Hidden video for face detection */}
      <video ref={videoRef} style={{ display: 'none' }} muted playsInline />

      {/* ── Sidebar: navigator ── */}
      <aside style={{
        width: 220, minHeight: '100vh', background: '#0f172a',
        display: 'flex', flexDirection: 'column', padding: '20px 14px',
        position: 'fixed', left: 0, top: 0, zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '0 4px' }}>
          <div style={{ width: 26, height: 26, background: '#1d4ed8', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontSize: 11, fontWeight: 800 }}>E</span>
          </div>
          <span style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: "'Outfit',sans-serif" }}>
            Exam<span style={{ color: '#60a5fa' }}>Sphere</span>
          </span>
        </div>

        {/* Proctoring status */}
        <div style={{ marginBottom: 16, padding: '0 4px' }}>
          <ProctoringBadge faceStatus={faceStatus} violations={violations} />
        </div>

        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', padding: '0 6px', marginBottom: 10 }}>
          Questions
        </p>

        {/* Question grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: '0 2px' }}>
          {questions.map((q, i) => {
            const answered = !!answers[q.question_id]
            const active   = i === currentIndex
            return (
              <button key={q.question_id} onClick={() => setCurrentIndex(i)}
                style={{
                  aspectRatio: '1', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontSize: 11, fontWeight: 700, transition: 'all .15s',
                  background: active ? '#1d4ed8' : answered ? 'rgba(29,78,216,0.35)' : 'rgba(255,255,255,0.07)',
                  color: active ? 'white' : answered ? '#93c5fd' : 'rgba(255,255,255,0.35)',
                  outline: active ? '2px solid #60a5fa' : 'none',
                  outlineOffset: 2,
                }}>
                {i + 1}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div style={{ marginTop: 16, padding: '0 4px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[
            { color: '#1d4ed8',           label: 'Current'    },
            { color: 'rgba(29,78,216,.35)', label: 'Answered' },
            { color: 'rgba(255,255,255,.07)', label: 'Unanswered' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{l.label}</span>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div style={{ marginTop: 'auto', padding: '0 4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Progress</span>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>
              {answeredCount}/{questions.length}
            </span>
          </div>
          <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: '#1d4ed8', borderRadius: 4,
              width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%`,
              transition: 'width .3s',
            }} />
          </div>

          {/* Violations display */}
          {violations > 0 && (
            <div style={{
              marginTop: 12, padding: '8px 10px', borderRadius: 8,
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)',
              fontSize: 11, color: '#fca5a5', fontWeight: 600, textAlign: 'center',
            }}>
              ⚠ {violations} violation{violations !== 1 ? 's' : ''} logged
            </div>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{ marginLeft: 220, flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* Top bar */}
        <header style={{
          background: 'white', borderBottom: '1px solid #e5e7eb',
          padding: '14px 32px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 5,
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', fontFamily: "'Outfit',sans-serif" }}>
              {exam?.title}
            </h1>
            <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>
              Question {currentIndex + 1} of {questions.length}
            </p>
          </div>

          {/* Timer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 }}>
                Time Remaining
              </p>
              <p style={{ fontSize: 28, fontWeight: 800, color: timerColor, fontFamily: "'Outfit',sans-serif", letterSpacing: -0.5, lineHeight: 1 }}>
                {formatTime(timeLeft)}
              </p>
            </div>
          </div>
        </header>

        {/* Time progress bar */}
        <div style={{ height: 3, background: '#f0f2f5' }}>
          <div style={{
            height: '100%', background: barColor,
            width: `${timePercent}%`, transition: 'width 1s linear, background .5s',
          }} />
        </div>

        {/* Question area */}
        <div style={{ flex: 1, padding: '32px', maxWidth: 720, margin: '0 auto', width: '100%' }}>
          {currentQuestion && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Question card */}
              <div style={{
                background: 'white', borderRadius: 16,
                border: '1px solid #e5e7eb', padding: '28px 28px 24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <span style={{ background: '#1d4ed8', color: 'white', fontSize: 11, fontWeight: 700, padding: '3px 12px', borderRadius: 20 }}>
                    Question {currentIndex + 1}
                  </span>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>{currentQuestion.points} pts</span>
                  {currentQuestion.difficulty && (() => {
                    const dc = { easy: { c: '#10b981', bg: 'rgba(16,185,129,.10)' }, medium: { c: '#f59e0b', bg: 'rgba(245,158,11,.10)' }, hard: { c: '#ef4444', bg: 'rgba(239,68,68,.10)' } }[currentQuestion.difficulty]
                    return dc ? (
                      <span style={{ fontSize: 11, fontWeight: 700, color: dc.c, background: dc.bg, padding: '2px 8px', borderRadius: 20, textTransform: 'capitalize' }}>
                        {currentQuestion.difficulty}
                      </span>
                    ) : null
                  })()}
                </div>
                <p style={{ fontSize: 15, color: '#1e293b', lineHeight: 1.7, fontWeight: 500 }}>
                  {currentQuestion.question_text}
                </p>
              </div>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {currentQuestion.options?.map((opt, i) => {
                  const selected = answers[currentQuestion.question_id] === opt.option_id
                  return (
                    <button key={opt.option_id} onClick={() => handleSelectAnswer(opt.option_id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 16,
                        padding: '14px 18px', borderRadius: 12, textAlign: 'left',
                        border: selected ? '2px solid #1d4ed8' : '2px solid #e5e7eb',
                        background: selected ? '#eff6ff' : 'white',
                        cursor: 'pointer', transition: 'all .15s',
                        boxShadow: selected ? '0 0 0 3px rgba(29,78,216,0.08)' : 'none',
                      }}>
                      <span style={{
                        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700, transition: 'all .15s',
                        background: selected ? '#1d4ed8' : '#f1f5f9',
                        color: selected ? 'white' : '#64748b',
                      }}>
                        {selected ? '✓' : OPTION_LABELS[i]}
                      </span>
                      <span style={{ fontSize: 14, fontWeight: selected ? 600 : 400, color: selected ? '#1e3a8a' : '#374151' }}>
                        {opt.option_text}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 }}>
                <button onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  style={{
                    padding: '10px 22px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                    background: '#f1f5f9', color: '#64748b', border: 'none', cursor: 'pointer',
                    opacity: currentIndex === 0 ? 0.4 : 1, fontFamily: "'DM Sans',sans-serif",
                  }}>
                  ← Back
                </button>

                <span style={{ fontSize: 12, color: '#94a3b8' }}>
                  {answeredCount} of {questions.length} answered
                </span>

                {currentIndex < questions.length - 1 ? (
                  <button onClick={() => setCurrentIndex(i => i + 1)}
                    style={{
                      padding: '10px 22px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                      background: '#1d4ed8', color: 'white', border: 'none', cursor: 'pointer',
                      fontFamily: "'DM Sans',sans-serif",
                    }}>
                    Next →
                  </button>
                ) : (
                  <button onClick={() => handleSubmit(false)} disabled={submitting}
                    style={{
                      padding: '10px 22px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                      background: allAnswered ? '#10b981' : '#64748b',
                      color: 'white', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer',
                      fontFamily: "'DM Sans',sans-serif", opacity: submitting ? 0.7 : 1,
                    }}>
                    {submitting ? 'Submitting…' : 'Submit Exam ✓'}
                  </button>
                )}
              </div>

            </div>
          )}
        </div>
      </main>

      {/* CSS keyframes for pulsing dot */}
      <style>{`
        @keyframes proc-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
      `}</style>
    </div>
  )
}

export default ExamSession
