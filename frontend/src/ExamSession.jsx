import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const OPTION_LABELS = ['A', 'B', 'C', 'D']

function ExamSession() {
  const { examId }  = useParams()
  const navigate    = useNavigate()
  const timerRef    = useRef(null)
  const submitRef   = useRef(false) // prevent double-submit

  const [exam, setExam]               = useState(null)
  const [questions, setQuestions]     = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  // answers: { [question_id]: selected_option_id }
  const [answers, setAnswers]         = useState({})
  const [timeLeft, setTimeLeft]       = useState(0)
  const [loading, setLoading]         = useState(true)
  const [submitting, setSubmitting]   = useState(false)
  const [fetchErr, setFetchErr]       = useState('')

  const submissionId = localStorage.getItem('submission_id')
  const studentId    = localStorage.getItem('user_id')

  // ── Fetch exam + questions ───────────────────────────────────
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const res  = await fetch(
          `http://localhost/ExamSphere/backend/exam/get_exam.php?exam_id=${examId}&include_questions=1`
        )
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

  // ── Countdown timer ──────────────────────────────────────────
  const handleAutoSubmit = useCallback(() => {
    if (!submitRef.current) handleSubmit(true)
  }, [])

  useEffect(() => {
    if (timeLeft <= 0 || loading) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          handleAutoSubmit()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [loading, handleAutoSubmit])

  // ── Format time ──────────────────────────────────────────────
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const timerColor = timeLeft < 300 ? 'text-red-500' : timeLeft < 600 ? 'text-amber-500' : 'text-blue-600'

  // ── Answer selection ─────────────────────────────────────────
  const handleSelectAnswer = (optionId) => {
    const qId = questions[currentIndex]?.question_id
    setAnswers(prev => ({ ...prev, [qId]: optionId }))
  }

  // ── Submit exam ──────────────────────────────────────────────
  const handleSubmit = async (auto = false) => {
    if (submitRef.current) return
    if (!auto) {
      const unanswered = questions.filter(q => !answers[q.question_id]).length
      if (unanswered > 0) {
        const confirm = window.confirm(
          `You have ${unanswered} unanswered question${unanswered !== 1 ? 's' : ''}. Submit anyway?`
        )
        if (!confirm) return
      }
    }

    submitRef.current = true
    clearInterval(timerRef.current)
    setSubmitting(true)

    // Build answers array
    const answersArray = questions.map(q => ({
      question_id:        q.question_id,
      selected_option_id: answers[q.question_id] || null,
    }))

    try {
      const res  = await fetch('http://localhost/ExamSphere/backend/exam/submit_exam.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          submission_id: parseInt(submissionId),
          student_id:    parseInt(studentId),
          exam_id:       parseInt(examId),
          answers:       answersArray,
        }),
      })
      const data = await res.json()

      if (data.success) {
        // Pass score to complete page via localStorage
        localStorage.setItem('last_score',       data.score)
        localStorage.setItem('last_total',        data.total_points)
        localStorage.setItem('last_percentage',   data.percentage)
        localStorage.setItem('last_exam_title',   exam?.title || '')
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

  // ── States ───────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm animate-pulse">Loading your exam…</p>
    </div>
  )

  if (fetchErr) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 shadow text-center max-w-sm">
        <p className="text-red-500 font-semibold">⚠ {fetchErr}</p>
      </div>
    </div>
  )

  const currentQuestion = questions[currentIndex]
  const answeredCount   = Object.keys(answers).length
  const allAnswered     = answeredCount === questions.length

  return (
    <div className="min-h-screen bg-gray-50 flex" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Left sidebar: question navigator ── */}
      <aside className="w-56 min-h-screen bg-[#0f172a] flex flex-col py-6 px-4 fixed left-0 top-0">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-6 px-1">
          <div className="w-6 h-6 rounded-md bg-blue-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <span className="text-white font-bold text-sm">
            Exam<span className="text-blue-400">Sphere</span>
          </span>
        </div>

        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider px-1 mb-3">
          Question Navigator
        </p>

        {/* Question number grid */}
        <div className="grid grid-cols-4 gap-1.5 px-1">
          {questions.map((q, i) => {
            const answered = !!answers[q.question_id]
            const active   = i === currentIndex
            return (
              <button
                key={q.question_id}
                onClick={() => setCurrentIndex(i)}
                className={`w-full aspect-square rounded-lg text-xs font-bold transition
                  ${active
                    ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                    : answered
                      ? 'bg-blue-900 text-blue-300'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 space-y-1.5 px-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="w-3 h-3 rounded bg-blue-600" /> Current
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="w-3 h-3 rounded bg-blue-900" /> Answered
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="w-3 h-3 rounded bg-slate-700" /> Unanswered
          </div>
        </div>

        {/* Progress */}
        <div className="mt-auto px-1">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>{answeredCount} / {questions.length} answered</span>
          </div>
          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="ml-56 flex-1 flex flex-col">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="font-bold text-gray-900 text-lg">{exam?.title}</h1>
            <p className="text-xs text-gray-400">
              Question {currentIndex + 1} of {questions.length}
            </p>
          </div>

          {/* Timer */}
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Time Remaining</p>
              <p className={`text-2xl font-bold tabular-nums ${timerColor}`}>
                {formatTime(timeLeft)}
              </p>
            </div>

            {/* Attempt lock badge */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-right">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Attempt Lock</p>
              <p className="text-xs text-gray-400">Session active</p>
              <p className="text-xs text-blue-500 font-medium">
                #{submissionId}
              </p>
            </div>
          </div>
        </header>

        {/* Question area */}
        <div className="flex-1 px-8 py-8 max-w-3xl w-full mx-auto">
          {currentQuestion && (
            <div className="space-y-6">

              {/* Question card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    Question #{currentIndex + 1} of {questions.length}
                  </span>
                  <span className="text-xs text-gray-400">{currentQuestion.points} pts</span>
                  {currentQuestion.difficulty && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize
                      ${{ easy: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', hard: 'bg-red-100 text-red-700' }[currentQuestion.difficulty]}`}>
                      {currentQuestion.difficulty}
                    </span>
                  )}
                </div>

                <p className="text-gray-800 text-base leading-relaxed font-medium">
                  {currentQuestion.question_text}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options?.map((opt, i) => {
                  const selected = answers[currentQuestion.question_id] === opt.option_id
                  return (
                    <button
                      key={opt.option_id}
                      onClick={() => handleSelectAnswer(opt.option_id)}
                      className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl border-2 text-left transition
                        ${selected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'}`}
                    >
                      <span className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition
                        ${selected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {OPTION_LABELS[i]}
                      </span>
                      <span className={`text-sm font-medium ${selected ? 'text-blue-800' : 'text-gray-700'}`}>
                        {opt.option_text}
                      </span>
                      {selected && (
                        <span className="ml-auto text-blue-500 font-bold text-lg">●</span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="px-6 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-40"
                >
                  ← Back
                </button>

                <span className="text-xs text-gray-400">
                  {answeredCount} of {questions.length} answered
                </span>

                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(i => i + 1)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
                  >
                    Save & Next →
                  </button>
                ) : (
                  <button
                    onClick={() => handleSubmit(false)}
                    disabled={submitting}
                    className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition
                      ${allAnswered
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-300 text-gray-500 hover:bg-gray-400'}`}
                  >
                    {submitting ? 'Submitting…' : 'Submit Exam ✓'}
                  </button>
                )}
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default ExamSession
