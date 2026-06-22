import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from './Icons'

const BASE = 'http://localhost/ExamSphere/backend'

// ── Anti‑cheat config ─────────────────────────────────────────
const WARN_BEFORE_LOCK = 3
const MAX_VIOLATIONS   = 5

// ── Proctoring status indicator ────────────────────────────────
function ProctoringBadge({ faceStatus, violations }) {
  const statusMap = {
    loading:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b', label: 'Loading detection…' },
    active:      { color: '#10b981', bg: 'rgba(16,185,129,0.10)', dot: '#10b981', label: 'Face verified' },
    uncertain:   { color: '#eab308', bg: 'rgba(234,179,8,0.10)',  dot: '#eab308', label: 'Face unclear' },
    no_face:     { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  dot: '#ef4444', label: 'No face detected' },
    multiple:    { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  dot: '#ef4444', label: 'Multiple faces' },
    unavailable: { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  dot: '#ef4444', label: 'Camera required' },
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

// ── Violation Warning Overlay ─────────────────────────────────
function ViolationWarning({ type, violations, max, onDismiss }) {
  const [cooldown, setCooldown] = useState(0)
  const isLocked = violations >= max
  const isForcedWait = violations >= WARN_BEFORE_LOCK && !isLocked

  useEffect(() => {
    if (!isForcedWait) return
    setCooldown(10)
    const id = setInterval(() => {
      setCooldown(c => {
        if (c <= 1) { clearInterval(id); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [isForcedWait, violations])

  const msgs = {
    tab:        { title: 'Tab Switch Detected',       body: 'You left the exam tab. This is a violation.' },
    blur:       { title: 'Window Focus Lost',         body: 'You switched away from the exam window.' },
    copy:       { title: 'Copy/Paste Blocked',        body: 'Unauthorized keyboard activity.' },
    devtools:   { title: 'Developer Tools Detected',  body: 'Inspection tools are not allowed.' },
    face:       { title: 'Face Verification Failed',  body: 'Your face must be clearly visible at all times.' },
    fullscreen: { title: 'Fullscreen Required',       body: 'The exam must be taken in fullscreen mode.' },
  }
  const m = msgs[type] || { title: 'Security Violation', body: 'Unauthorised activity detected.' }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{
        background: 'white', borderRadius: 20, padding: '36px 40px',
        maxWidth: 440, width: '90%', textAlign: 'center',
        boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
        border: `1px solid ${isLocked ? '#ef4444' : '#e5e7eb'}`,
      }}>
        <Icon.Error style={{ width: 44, height: 44, color: '#ef4444', marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 12, fontFamily: "'Outfit', sans-serif" }}>
          {isLocked ? 'EXAM LOCKED' : m.title}
        </h2>
        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>
          {isLocked ? 'Too many violations. Your exam has been submitted automatically.' : m.body}
        </p>
        {!isLocked && (
          <div style={{
            background: '#fef2f2', borderRadius: 10, padding: '12px 16px',
            marginBottom: 20, fontSize: 13, color: '#dc2626', fontWeight: 600,
          }}>
            {isForcedWait && cooldown > 0
              ? `Penalty cooldown… Please wait ${cooldown} second${cooldown > 1 ? 's' : ''}`
              : `Violation ${violations} of ${max} — ${max - violations} remaining`}
          </div>
        )}
        {isLocked ? (
          <div style={{ color: '#ef4444', fontWeight: 600, fontSize: 14 }}>Submitting your answers now…</div>
        ) : (
          <button
            onClick={isForcedWait && cooldown > 0 ? undefined : onDismiss}
            disabled={isForcedWait && cooldown > 0}
            style={{
              background: isForcedWait && cooldown > 0 ? '#e5e7eb' : '#1d4ed8',
              color: isForcedWait && cooldown > 0 ? '#9ca3af' : 'white',
              border: 'none', padding: '12px 32px', borderRadius: 12,
              fontSize: 14, fontWeight: 700,
              cursor: (isForcedWait && cooldown > 0) ? 'not-allowed' : 'pointer',
              width: '100%', fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {isForcedWait && cooldown > 0
              ? `Wait ${cooldown}s before continuing`
              : type === 'fullscreen' ? 'Enter Fullscreen & Continue' : 'I understand — return to exam'}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Face Proctor (MANDATORY, with 3‑photo capture) ─────────────
function FaceProctor({ videoRef, faceStatus, setFaceStatus, addViolation, onReady, submissionId, examDuration }) {
  const canvasRef = useRef(null)

  // Helper to capture and send photo with stage info
  const captureAndSend = useCallback(async (stage) => {
    if (!videoRef.current || !submissionId) return
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 240
      const ctx = canvas.getContext('2d')
      ctx.drawImage(videoRef.current, 0, 0, 320, 240)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.6)
      await fetch(`${BASE}/exam/capture_photo.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submission_id: submissionId, image: dataUrl, stage }),
      }).catch(e => console.warn('Photo upload failed', e))
    } catch (e) {}
  }, [videoRef, submissionId])

  useEffect(() => {
    let stream = null
    let interval = null
    let midTimer = null, endTimer = null

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
      } catch (e) {
        setFaceStatus('unavailable')
        alert('Camera access is required for this exam. Please allow camera and reload.')
        return
      }

      // Load face detection models
      if (typeof faceapi === 'undefined' && typeof window.faceapi === 'undefined') {
        setFaceStatus('unavailable')
        console.error('face-api.js not loaded — check /face-api.min.js in public/')
        onReady() // still let exam proceed
        return
      }
      // face-api.js sets both faceapi and window.faceapi — use whichever is available
      const fa = (typeof faceapi !== 'undefined') ? faceapi : window.faceapi

      try {
        // Use local weights from /weights folder in public
        await fa.nets.tinyFaceDetector.loadFromUri('/weights')
      } catch (e) {
        setFaceStatus('unavailable')
        console.error('Failed to load models:', e)
        onReady() // still proceed
        return
      }

      const displaySize = { width: 160, height: 120 }
      if (canvasRef.current) fa.matchDimensions(canvasRef.current, displaySize)

      setFaceStatus('loading')
      // Allow a short buffer for first detections, then enable exam
      setTimeout(() => {
        setFaceStatus('checking')
        onReady()   // Exam starts now – face violations will be recorded

        // Schedule three photos based on exam duration
        const totalSeconds = (examDuration || 30) * 60
        if (totalSeconds > 0 && submissionId) {
          // 1. Start: capture immediately
          captureAndSend('start')

          // 2. Mid: at 50% of total time
          midTimer = setTimeout(() => captureAndSend('mid'), totalSeconds * 0.5 * 1000)

          // 3. End: at 90% of total time (near submission)
          endTimer = setTimeout(() => captureAndSend('end'), totalSeconds * 0.9 * 1000)
        }
      }, 1500)

      const detect = async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return
        try {
          const options = new fa.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.4 })
          const results = await fa.detectAllFaces(videoRef.current, options)
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d')
            ctx.clearRect(0, 0, displaySize.width, displaySize.height)
            if (results && results.length) {
              const resized = fa.resizeResults(results, displaySize)
              fa.draw.drawDetections(canvasRef.current, resized)
            }
          }
          if (!results || results.length === 0) {
            setFaceStatus('no_face')
            addViolation('face')
          } else if (results.length > 1) {
            setFaceStatus('multiple')
            addViolation('face')
          } else {
            const conf = results[0].detection.score
            if (conf >= 0.8) {
              setFaceStatus('active')
            } else if (conf >= 0.4) {
              setFaceStatus('uncertain')
              if (!window._lastUncertainViolation || Date.now() - window._lastUncertainViolation > 6000) {
                addViolation('face')
                window._lastUncertainViolation = Date.now()
              }
            } else {
              setFaceStatus('no_face')
              addViolation('face')
            }
          }
        } catch (err) {
          console.error('Detection error:', err)
          setFaceStatus('unavailable')
        }
      }

      interval = setInterval(detect, 800)
    }

    startCamera()

    return () => {
      if (interval) clearInterval(interval)
      if (midTimer) clearTimeout(midTimer)
      if (endTimer) clearTimeout(endTimer)
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [submissionId, examDuration, addViolation, setFaceStatus, onReady, videoRef, captureAndSend])

  const borderColor = {
    loading: '#f59e0b',
    active: '#10b981',
    uncertain: '#eab308',
    no_face: '#ef4444',
    checking: '#f59e0b',
    unavailable: '#ef4444',
  }[faceStatus] || '#ef4444'

  return (
    <div style={{
      position: 'fixed', bottom: 20, right: 20, zIndex: 2000,
      width: 160, height: 120, borderRadius: 16, overflow: 'hidden',
      border: `2px solid ${borderColor}`, boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
      background: '#0f172a',
    }}>
      <video ref={videoRef} autoPlay muted playsInline
        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
      />
      <canvas ref={canvasRef} style={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: 8, left: 8,
        display: 'flex', alignItems: 'center', gap: 4,
        background: 'rgba(0,0,0,0.6)', borderRadius: 6,
        padding: '2px 8px', color: 'white', fontSize: 10, fontWeight: 700,
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%', background: '#ef4444',
          animation: 'proc-pulse 1.5s infinite',
        }} />
        PROCTOR
      </div>
    </div>
  )
}

// ── Wandering Eye (fun UI element) ─────────────────────────────
function WanderingEye() {
  const eyeRef = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [pupil, setPupil] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const wander = () => setPos({ x: Math.random() * (window.innerWidth - 100), y: Math.random() * (window.innerHeight - 100) })
    wander()
    const id = setInterval(wander, 3000 + Math.random() * 2000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onMove = (e) => {
      const rect = eyeRef.current?.getBoundingClientRect()
      if (!rect) return
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx)
      const dist = Math.min(Math.hypot(e.clientX - cx, e.clientY - cy), 10)
      setPupil({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div ref={eyeRef} style={{
      position: 'fixed', left: pos.x, top: pos.y, zIndex: 1000, pointerEvents: 'none',
      transition: 'left 3s, top 3s',
    }}>
      <div style={{
        width: 44, height: 32, background: 'white', borderRadius: '50%',
        border: '2px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', position: 'relative',
      }}>
        <div style={{
          width: 18, height: 18, borderRadius: '50%', background: '#1d4ed8',
          transform: `translate(${pupil.x}px, ${pupil.y}px)`,
          transition: 'transform 0.1s linear',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#0f172a' }} />
        </div>
        <div style={{ position: 'absolute', top: 6, left: 12, width: 5, height: 5, borderRadius: '50%', background: 'rgba(255,255,255,0.9)' }} />
      </div>
      <div style={{ textAlign: 'center', marginTop: 3, fontSize: 9, fontWeight: 700, color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", textTransform: 'uppercase' }}>AI Proctor</div>
    </div>
  )
}

// ── Main ExamSession Component ──────────────────────────────────
function ExamSession() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const timerRef = useRef(null)
  const submitRef = useRef(false)

  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [fetchErr, setFetchErr] = useState('')

  const [violations, setViolations] = useState(0)
  const [warningType, setWarningType] = useState(null)
  const [faceStatus, setFaceStatus] = useState('loading')
  const [lockedOut, setLockedOut] = useState(false)
  const [examStarted, setExamStarted] = useState(false)

  const violationsRef = useRef(0)
  const addViolationRef = useRef(null)
  const submissionId = localStorage.getItem('submission_id')
  const studentId    = localStorage.getItem('user_id')

  // ── Early fullscreen request (before exam starts) ─────────────
  useEffect(() => {
    // Request fullscreen as soon as component mounts
    const requestEarlyFS = async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
        }
      } catch (err) {
        console.warn('Early fullscreen request failed (normal):', err.message)
      }
    }
    
    requestEarlyFS()
    
    // Cleanup: exit fullscreen when component unmounts (exam completed/navigated away)
    return () => {
      try {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {})
        }
      } catch (err) {}
    }
  }, [])

  // ── Fetch exam data + shuffle options client‑side ────────────
  useEffect(() => {
    const url = `${BASE}/exam/get_exam.php?exam_id=${examId}&include_questions=1` +
                (submissionId ? `&submission_id=${submissionId}` : '')
    
    // Robust Fisher-Yates shuffle
    const shuffleArray = (array) => {
      const arr = [...array]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[arr[j] ? j : i]] = [arr[arr[j] ? j : i], arr[i]]
      }
      return arr
    }

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setExam(data.exam)
          
          // Shuffle questions AND their options
          // Note: Backend might already provide shuffled data if submission_id is used,
          // but we apply robust client-side shuffle as a final layer if needed.
          const processedQuestions = (data.questions || []).map(q => ({
            ...q,
            // Re-shuffle options and clear original labels to ensure student sees A, B, C, D
            options: shuffleArray(q.options || [])
          }))
          
          setQuestions(processedQuestions)
          setTimeLeft((data.exam.duration_minutes || 30) * 60)
          localStorage.setItem('passing_grade', data.exam.passing_grade ?? 50)
        } else {
          setFetchErr(data.message || 'Could not load exam.')
        }
      })
      .catch(() => setFetchErr('Could not connect to server.'))
      .finally(() => setLoading(false))
  }, [examId, submissionId])

  const handleCameraReady = useCallback(() => {
    setExamStarted(true)
    // Enforce fullscreen immediately (one-time attempt)
    try { 
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(err => {
          console.warn('Initial fullscreen request failed:', err)
        })
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err)
    }
  }, [])

  // ── Fullscreen enforcement (mandatory) ───────────────────────
  useEffect(() => {
    const onFSChange = () => {
      if (!document.fullscreenElement && !submitRef.current && examStarted) {
        // Log violation - this will trigger the warning modal with cooldown
        if (addViolationRef.current) {
          addViolationRef.current('fullscreen')
        }
        
        // IMMEDIATELY re-enter fullscreen (don't wait for modal dismiss)
        setTimeout(() => {
          if (!document.fullscreenElement && !submitRef.current) {
            try {
              document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
            } catch (err) {
              console.warn('Failed to re-enter fullscreen:', err)
            }
          }
        }, 100) // 100ms delay to allow event to fully process
      }
    }
    document.addEventListener('fullscreenchange', onFSChange)
    return () => document.removeEventListener('fullscreenchange', onFSChange)
  }, [examStarted])

  // ── Continuous fullscreen enforcement every 1 second ──────────
  useEffect(() => {
    if (!examStarted || submitRef.current) return
    
    const enforceFS = setInterval(() => {
      // If not in fullscreen and exam is still running, re-enter immediately
      if (!document.fullscreenElement && !submitRef.current && examStarted) {
        try {
          document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
        } catch (err) {
          console.warn('Fullscreen enforcement failed:', err)
        }
      }
    }, 1000) // Every 1 second instead of 2
    
    return () => clearInterval(enforceFS)
  }, [examStarted])

  // ── Tab / visibility detection ───────────────────────────────
  useEffect(() => {
    const onVisChange = () => { if (document.hidden && !submitRef.current && examStarted && addViolationRef.current) addViolationRef.current('tab') }
    const onBlur = () => { if (!submitRef.current && examStarted && addViolationRef.current) addViolationRef.current('blur') }
    document.addEventListener('visibilitychange', onVisChange)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('visibilitychange', onVisChange)
      window.removeEventListener('blur', onBlur)
    }
  }, [examStarted])

  // ── Block copy / paste / right-click / keyboard shortcuts ────
  useEffect(() => {
    const blockCopy = (e) => { e.preventDefault(); if (addViolationRef.current) addViolationRef.current('copy') }
    const blockContext = (e) => e.preventDefault()
    const blockKeys = (e) => {
      if (e.key === 'F12' ||
          (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key.toUpperCase())) ||
          (e.ctrlKey && ['U','C','V','A'].includes(e.key.toUpperCase()))) {
        e.preventDefault()
        if (addViolationRef.current) addViolationRef.current('copy')
      }
    }
    document.addEventListener('copy', blockCopy)
    document.addEventListener('cut', blockCopy)
    document.addEventListener('contextmenu', blockContext)
    document.addEventListener('keydown', blockKeys)
    return () => {
      document.removeEventListener('copy', blockCopy)
      document.removeEventListener('cut', blockCopy)
      document.removeEventListener('contextmenu', blockContext)
      document.removeEventListener('keydown', blockKeys)
    }
  }, [])

  // DevTools detection
  useEffect(() => {
    const checkDevTools = () => {
      if ((window.outerWidth - window.innerWidth > 160 || window.outerHeight - window.innerHeight > 160) && examStarted && addViolationRef.current) {
        addViolationRef.current('devtools')
      }
    }
    const id = setInterval(checkDevTools, 2000)
    return () => clearInterval(id)
  }, [examStarted])

  // Violation handler
  const addViolation = useCallback((type) => {
    if (submitRef.current || lockedOut || !examStarted) return
    violationsRef.current += 1
    const newCount = violationsRef.current
    setViolations(newCount)
    setWarningType(type)

    // Correct path to log_violation.php
    fetch(`${BASE}/teacher/log_violation.php`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submission_id: submissionId, student_id: studentId, exam_id: examId, type, count: newCount }),
    }).catch(() => {})

    if (newCount >= MAX_VIOLATIONS) {
      setLockedOut(true)
      setTimeout(() => { handleSubmit(true) }, 2000)
    }
  }, [submissionId, studentId, examId, lockedOut, examStarted])

  // Update ref with latest addViolation
  useEffect(() => {
    addViolationRef.current = addViolation
  }, [addViolation])

  const dismissWarning = async () => {
    // Just dismiss the warning - fullscreen will re-enter automatically via fullscreenchange handler
    setWarningType(null)
  }

  // Timer
  useEffect(() => {
    if (!examStarted || timeLeft <= 0 || loading) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [examStarted, loading, timeLeft])

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const handleSelectAnswer = (optionId) => {
    const qId = questions[currentIndex]?.question_id
    setAnswers(prev => ({ ...prev, [qId]: optionId }))
  }

  const handleSubmit = async (auto = false) => {
    if (submitRef.current) return
    if (!auto && questions.filter(q => !answers[q.question_id]).length > 0 &&
        !window.confirm(`You have unanswered questions. Submit anyway?`)) return
    submitRef.current = true
    clearInterval(timerRef.current)
    setSubmitting(true)
    if (document.fullscreenElement) {
      try { await document.exitFullscreen() } catch {}
    }

    const answersArray = questions.map(q => ({
      question_id: q.question_id,
      selected_option_id: answers[q.question_id] || null,
    }))

    try {
      const res = await fetch(`${BASE}/exam/submit_exam.php`, {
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
        navigate(`/exam/${examId}/complete`)
      } else {
        alert('Submission failed: ' + data.message)
        submitRef.current = false
        setSubmitting(false)
      }
    } catch {
      alert('Could not connect to server.')
      submitRef.current = false
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans',sans-serif" }}>
      <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading your exam…</p>
    </div>
  )
  if (fetchErr) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans',sans-serif" }}>
      <div style={{ background: 'white', borderRadius: 18, padding: '32px 40px', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <p style={{ color: '#ef4444', fontWeight: 600, marginBottom: 12 }}>{fetchErr}</p>
        <button onClick={() => navigate('/dashboard')} style={{ color: '#1d4ed8', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}>Back to Dashboard</button>
      </div>
    </div>
  )

  const answeredCount   = Object.keys(answers).length
  const allAnswered     = answeredCount === questions.length
  const currentQuestion = questions[currentIndex]
  const isLowTime       = timeLeft > 0 && timeLeft < 60
  const timerColor      = timeLeft < 300 ? '#ef4444' : timeLeft < 600 ? '#f59e0b' : '#1d4ed8'

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex', fontFamily: "'DM Sans', sans-serif", userSelect: 'none' }}>
      {isLowTime && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
          background: '#ef4444', color: 'white', textAlign: 'center',
          padding: '4px 0', fontSize: 11, fontWeight: 800, textTransform: 'uppercase',
          letterSpacing: 1, animation: 'low-time-pulse 1s infinite'
        }}>
          ⚠️ Time Critical: Less than a minute remaining!
        </div>
      )}

      {/* Always render FaceProctor so it can initialize */}
      <FaceProctor
        videoRef={videoRef}
        faceStatus={faceStatus}
        setFaceStatus={setFaceStatus}
        addViolation={addViolation}
        onReady={handleCameraReady}
        submissionId={submissionId}
        examDuration={exam?.duration_minutes || 30}
      />

      {/* Violation Warning Overlay */}
      {warningType && (
        <ViolationWarning
          type={warningType}
          violations={violations}
          max={MAX_VIOLATIONS}
          onDismiss={dismissWarning}
        />
      )}

      {/* Wait for camera & face detection to start exam */}
      {!examStarted ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
          <div style={{ width: 50, height: 50, border: '4px solid #e5e7eb', borderTopColor: '#1d4ed8', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: '#64748b', fontSize: 14, textAlign: 'center' }}>Initialising secure proctoring…<br/>Please allow camera access.</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <>
          <WanderingEye />
          {/* Sidebar */}
          <aside style={{
            width: 220, minHeight: '100vh', background: '#0f172a',
            display: 'flex', flexDirection: 'column', padding: '20px 14px',
            position: 'fixed', left: 0, top: 0, zIndex: 10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '0 4px' }}>
              <div style={{ width: 26, height: 26, background: '#1d4ed8', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon.ExamSphere style={{ width: 16, height: 16, color: 'white' }} />
              </div>
              <span style={{ color: 'white', fontWeight: 700, fontSize: 14, fontFamily: "'Outfit',sans-serif" }}>
                Exam<span style={{ color: '#60a5fa' }}>Sphere</span>
              </span>
            </div>

            <div style={{ marginBottom: 16, padding: '0 4px' }}>
              <ProctoringBadge faceStatus={faceStatus} violations={violations} />
            </div>

            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', padding: '0 6px', marginBottom: 10 }}>Questions</p>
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
                      outline: active ? '2px solid #60a5fa' : 'none', outlineOffset: 2,
                    }}>
                    {i + 1}
                  </button>
                )
              })}
            </div>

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

              {violations > 0 && (
                <div style={{
                  marginTop: 12, padding: '8px 10px', borderRadius: 8,
                  background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)',
                  fontSize: 11, color: '#fca5a5', fontWeight: 600, textAlign: 'center',
                }}>
                  {violations} violation{violations !== 1 ? 's' : ''} logged
                </div>
              )}
            </div>
          </aside>

          {/* Main content */}
          <main style={{ marginLeft: 220, flex: 1, display: 'flex', flexDirection: 'column' }}>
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

              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 }}>
                    Time Remaining
                  </p>
                  <p style={{ fontSize: 28, fontWeight: 800, color: timerColor, fontFamily: "'Outfit',sans-serif", letterSpacing: -0.5, lineHeight: 1 }}>
                    {examStarted ? formatTime(timeLeft) : '--:--'}
                  </p>
                </div>
              </div>
            </header>

            <div style={{ height: 3, background: '#f0f2f5' }}>
              <div style={{
                height: '100%', background: timerColor,
                width: `${(timeLeft / ((exam?.duration_minutes || 30) * 60)) * 100}%`,
                transition: 'width 1s linear, background .5s',
              }} />
            </div>

            <div style={{ flex: 1, padding: '32px', maxWidth: 720, margin: '0 auto', width: '100%' }}>
              {currentQuestion && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {currentQuestion.options?.map((opt, idx) => {
                      const selected = answers[currentQuestion.question_id] === opt.option_id
                      const label = String.fromCharCode(65 + idx) // A, B, C, D based on shuffled order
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
                            {selected ? '✓' : label}
                          </span>
                          <span style={{ fontSize: 14, fontWeight: selected ? 600 : 400, color: selected ? '#1e3a8a' : '#374151' }}>
                            {opt.option_text}
                          </span>
                        </button>
                      )
                    })}
                  </div>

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
                        {submitting ? 'Submitting…' : 'Submit Exam'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        </>
      )}

      <style>{`
        @keyframes proc-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes low-time-pulse {
          0%, 100% { background: #ef4444; }
          50% { background: #dc2626; transform: scale(1.02); }
        }
      `}</style>
    </div>
  )
}

export default ExamSession