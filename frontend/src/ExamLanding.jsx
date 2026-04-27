import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

function ExamLanding() {
  const { examId } = useParams()
  const navigate   = useNavigate()

  const [exam, setExam]         = useState(null)
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(true)
  const [starting, setStarting] = useState(false)
  const [fetchErr, setFetchErr] = useState('')

  // ── Fetch exam metadata ──────────────────────────────────────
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

  // ── Start exam handler ───────────────────────────────────────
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
        // Store submission_id so ExamSession can use it
        localStorage.setItem('submission_id', data.submission_id)
        navigate(`/student/exam/${examId}/session`)
      } else {
        setError(data.message || 'Could not start exam.')
      }
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Request timed out.' : 'Could not connect to server.')
    }

    setStarting(false)
  }

  // ── Loading / error states ───────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-400 text-sm animate-pulse">Loading exam details…</div>
    </div>
  )

  if (fetchErr) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 shadow text-center max-w-sm">
        <p className="text-red-500 font-semibold mb-2">⚠ {fetchErr}</p>
        <button onClick={() => navigate('/student/dashboard')} className="text-sm text-blue-600 hover:underline">
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  const totalPoints = exam.questions?.reduce((sum, q) => sum + q.points, 0) || 0

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>

      <div className="w-full max-w-lg">

        {/* ExamSphere logo */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <span className="font-bold text-lg text-gray-800">
            Exam<span className="text-blue-600">Sphere</span>
          </span>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Blue header strip */}
          <div className="bg-blue-600 px-8 py-6">
            <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider mb-1">
              You are about to start
            </p>
            <h1 className="text-white text-2xl font-bold">{exam.title}</h1>
            {exam.subject && (
              <span className="inline-block mt-2 bg-blue-500 text-blue-100 text-xs px-3 py-1 rounded-full font-medium">
                {exam.subject}
              </span>
            )}
          </div>

          <div className="px-8 py-6 space-y-6">

            {/* Exam stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Questions',  value: exam.question_count || '—' },
                { label: 'Duration',   value: `${exam.duration_minutes} min` },
                { label: 'Total Score', value: `${totalPoints} pts` },
              ].map(stat => (
                <div key={stat.label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                  <p className="text-lg font-bold text-gray-800">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Instructions */}
            {exam.description && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">
                  Instructions
                </p>
                <p className="text-sm text-amber-800 leading-relaxed">{exam.description}</p>
              </div>
            )}

            {/* One attempt warning */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
              <span className="text-red-500 text-lg flex-shrink-0">⚠</span>
              <div>
                <p className="text-xs font-bold text-red-700 uppercase tracking-wider mb-0.5">
                  One Attempt Only
                </p>
                <p className="text-sm text-red-600 leading-relaxed">
                  Clicking <strong>Proceed to Exam</strong> locks your session. Refreshing or
                  closing the tab will count as a submission. You cannot retake this exam.
                </p>
              </div>
            </div>

            {/* Password field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Exam Access Password
              </label>
              <input
                type="password"
                placeholder="Enter the password provided by your teacher"
                value={password}
                onChange={e => { setPassword(e.target.value); setError('') }}
                onKeyDown={e => e.key === 'Enter' && handleStart()}
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition
                  ${error ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-blue-300'}`}
              />
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>

            {/* Student identity confirmation */}
            <div className="bg-blue-50 rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {(localStorage.getItem('first_name') || 'S')[0]}
              </div>
              <div className="text-sm">
                <p className="font-semibold text-blue-800">
                  {localStorage.getItem('first_name')} — Student #{localStorage.getItem('student_number')}
                </p>
                <p className="text-blue-500 text-xs">This exam will be submitted under your identity</p>
              </div>
            </div>

            {/* Proceed button */}
            <button
              onClick={handleStart}
              disabled={starting || !password.trim()}
              className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {starting ? 'Starting exam…' : 'Proceed to Exam →'}
            </button>

            <button
              onClick={() => navigate('/student/dashboard')}
              className="w-full text-center text-sm text-gray-400 hover:text-gray-600 transition"
            >
              ← Back to Dashboard
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}

export default ExamLanding
