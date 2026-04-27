import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Constants ─────────────────────────────────────────────────
const OPTION_LABELS = ['A', 'B', 'C', 'D']

const DIFFICULTIES = ['easy', 'medium', 'hard']

const EMPTY_QUESTION = {
  question_text:      '',
  points:             5,
  subject_tag:        '',
  topic_tag:          '',
  difficulty:         'medium',
  expected_time_mins: 2,
  options: [
    { label: 'A', text: '', is_correct: false },
    { label: 'B', text: '', is_correct: false },
    { label: 'C', text: '', is_correct: false },
    { label: 'D', text: '', is_correct: false },
  ],
}

// ── Helpers ───────────────────────────────────────────────────
function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// ── Sidebar nav items ─────────────────────────────────────────
const NAV = [
  { label: 'Dashboard',    path: '/teacher/dashboard', icon: '⊞' },
  { label: 'Create Exam',  path: '/teacher/create-question', icon: '✎', active: true },
  { label: 'Manage Exams', path: '/teacher/manage-exams', icon: '☰' },
  { label: 'Questions',    path: '/teacher/questions', icon: '?' },
  { label: 'Students',     path: '/teacher/students', icon: '👤' },
  { label: 'Results',      path: '/teacher/results', icon: '📊' },
  { label: 'Profile',      path: '/teacher/profile', icon: '👤' },
]

// ── Component ─────────────────────────────────────────────────
function CreateQuestion() {
  const navigate   = useNavigate()
  const submitRef  = useRef(0)

  const firstName = localStorage.getItem('first_name') || 'Teacher'

  // Current question being edited
  const [question, setQuestion]   = useState(deepClone(EMPTY_QUESTION))
  // All saved questions in this session (question bank)
  const [savedQuestions, setSavedQuestions] = useState([])
  // Which saved question is selected for preview (null = current draft)
  const [previewIndex, setPreviewIndex]     = useState(null)
  // Validation errors
  const [errors, setErrors]       = useState({})
  const [touched, setTouched]     = useState({})
  // Submission state
  const [saving, setSaving]       = useState(false)
  const [message, setMessage]     = useState('')
  // Metadata panel open/closed
  const [metaOpen, setMetaOpen]   = useState(true)
  // Which question number are we on
  const questionNumber = savedQuestions.length + 1

  // ── Validation ──────────────────────────────────────────────
  const validate = (q = question) => {
    const errs = {}
    if (!q.question_text.trim())
      errs.question_text = 'Question text is required.'
    if (!q.options.every(o => o.text.trim()))
      errs.options = 'All four options must be filled in.'
    if (!q.options.some(o => o.is_correct))
      errs.correct = 'Select the correct answer.'
    if (!q.points || q.points < 1)
      errs.points = 'Points must be at least 1.'
    return errs
  }

  // ── Handlers ────────────────────────────────────────────────
  const handleQuestionText = (e) => {
    const updated = { ...question, question_text: e.target.value }
    setQuestion(updated)
    if (touched.question_text) setErrors(validate(updated))
  }

  const handleOptionText = (index, value) => {
    const opts = question.options.map((o, i) =>
      i === index ? { ...o, text: sanitize(value) } : o
    )
    const updated = { ...question, options: opts }
    setQuestion(updated)
    if (touched.options) setErrors(validate(updated))
  }

  const handleCorrectAnswer = (index) => {
    const opts = question.options.map((o, i) => ({
      ...o, is_correct: i === index,
    }))
    const updated = { ...question, options: opts }
    setQuestion(updated)
    if (touched.correct) setErrors(validate(updated))
  }

  const handleMeta = (field, value) => {
    setQuestion(q => ({ ...q, [field]: value }))
  }

  const handleBlurField = (field) => {
    setTouched(t => ({ ...t, [field]: true }))
    setErrors(validate())
  }

  // Save & Add Another — stores current question, resets form
  const handleSaveAndAdd = async () => {
    setTouched({ question_text: true, options: true, correct: true, points: true })
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    submitRef.current += 1
    const thisSubmit = submitRef.current
    setSaving(true)
    setMessage('')

    try {
      const controller = new AbortController()
      const timeout    = setTimeout(() => controller.abort(), 10000)

      const payload = {
        ...question,
        question_order: questionNumber,
        teacher_id:     localStorage.getItem('user_id'),
      }

      const res = await fetch('http://localhost/ExamSphere/backend/exam/create_question.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify(payload),
      })
      clearTimeout(timeout)
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()

      if (data.success) {
        // Store locally with the returned question_id
        setSavedQuestions(prev => [
          ...prev,
          { ...question, question_id: data.question_id, order: questionNumber },
        ])
        setPreviewIndex(savedQuestions.length) // preview the just-saved one
        setQuestion(deepClone(EMPTY_QUESTION))
        setTouched({})
        setErrors({})
        setMessage('✅ Question #' + questionNumber + ' saved!')
      } else {
        setMessage('❌ ' + data.message)
      }
    } catch (err) {
      setMessage(err.name === 'AbortError' ? '❌ Request timed out.' : '❌ Could not connect to server.')
    }

    if (thisSubmit === submitRef.current) setSaving(false)
  }

  // Discard current draft
  const handleDiscard = () => {
    setQuestion(deepClone(EMPTY_QUESTION))
    setTouched({})
    setErrors({})
    setMessage('')
    setPreviewIndex(null)
  }

  // Preview a saved question
  const previewQuestion = previewIndex !== null ? savedQuestions[previewIndex] : null

  // ── Field styling ────────────────────────────────────────────
  const fieldClass = (name) =>
    `w-full px-3 py-2 rounded-lg border text-sm transition focus:outline-none focus:ring-2 ${
      errors[name]
        ? 'border-red-400 focus:ring-red-300'
        : 'border-gray-200 focus:ring-blue-300'
    }`

  const difficultyColor = {
    easy:   'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard:   'bg-red-100 text-red-700',
  }

  return (
    <div className="flex min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside className="w-64 min-h-screen bg-[#0f172a] flex flex-col py-6 px-4 fixed left-0 top-0 z-10">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10 px-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <span className="text-white font-bold text-lg">
            Exam<span className="text-blue-400">Sphere</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {NAV.map(item => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-left
                ${item.active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <button
          onClick={() => { localStorage.clear(); navigate('/login') }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition mt-4"
        >
          <span>⇥</span> Logout
        </button>
      </aside>

      {/* ── Main content ── */}
      <main className="ml-64 flex-1 p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Question Bank</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {savedQuestions.length > 0
                ? `${savedQuestions.length} question${savedQuestions.length !== 1 ? 's' : ''} saved · Adding Question #${questionNumber}`
                : 'Build your exam question by question'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
              {firstName[0]}
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-800">{firstName}</p>
              <p className="text-gray-400 text-xs">Teacher</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">

          {/* ── LEFT: Question editor (2/3 width) ── */}
          <div className="col-span-2 space-y-5">

            {/* Question card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

              {/* Question number badge */}
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Question #{questionNumber}
                </span>
                {savedQuestions.length > 0 && (
                  <span className="text-xs text-gray-400">
                    {savedQuestions.length} saved before this
                  </span>
                )}
              </div>

              {/* Question stem */}
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Question Text
              </label>
              <textarea
                rows={4}
                placeholder="Type your question here… e.g. What is the capital of France?"
                value={question.question_text}
                onChange={handleQuestionText}
                onBlur={() => handleBlurField('question_text')}
                className={`w-full px-4 py-3 rounded-xl border text-sm resize-none transition focus:outline-none focus:ring-2 ${
                  errors.question_text
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-200 focus:ring-blue-300'
                }`}
              />
              {errors.question_text && (
                <p className="text-xs text-red-500 mt-1">{errors.question_text}</p>
              )}
            </div>

            {/* Options card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-semibold text-gray-700">
                  Multiple Choice Options
                </label>
                <span className="text-xs text-gray-400">Select the correct answer →</span>
              </div>

              <div className="space-y-3">
                {question.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-3">

                    {/* Correct answer radio */}
                    <button
                      type="button"
                      onClick={() => handleCorrectAnswer(i)}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition font-bold text-xs
                        ${opt.is_correct
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-gray-300 text-gray-400 hover:border-blue-400'}`}
                      title="Mark as correct answer"
                    >
                      {opt.is_correct ? '✓' : OPTION_LABELS[i]}
                    </button>

                    {/* Option label badge */}
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                      ${opt.is_correct ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                      {OPTION_LABELS[i]}
                    </span>

                    {/* Option text input */}
                    <input
                      type="text"
                      placeholder={`Option ${OPTION_LABELS[i]}`}
                      value={opt.text}
                      onChange={e => handleOptionText(i, e.target.value)}
                      onBlur={() => handleBlurField('options')}
                      className={`flex-1 px-3 py-2.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2
                        ${opt.is_correct
                          ? 'border-blue-300 bg-blue-50 focus:ring-blue-300'
                          : errors.options
                            ? 'border-red-300 focus:ring-red-200'
                            : 'border-gray-200 focus:ring-blue-300'}`}
                    />
                  </div>
                ))}
              </div>

              {errors.options && (
                <p className="text-xs text-red-500 mt-2">{errors.options}</p>
              )}
              {errors.correct && (
                <p className="text-xs text-red-500 mt-1">{errors.correct}</p>
              )}

              {/* Correct answer indicator */}
              {question.options.some(o => o.is_correct) && (
                <div className="mt-3 flex items-center gap-2 text-xs text-blue-600 font-medium">
                  <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">✓</span>
                  Correct answer: Option {question.options.find(o => o.is_correct)?.label}
                </div>
              )}
            </div>

            {/* Metadata panel */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <button
                type="button"
                onClick={() => setMetaOpen(v => !v)}
                className="w-full flex items-center justify-between px-6 py-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                <span>Advanced Linking Metadata</span>
                <span className={`transition-transform ${metaOpen ? 'rotate-180' : ''}`}>▾</span>
              </button>

              {metaOpen && (
                <div className="px-6 pb-6 grid grid-cols-2 gap-4 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1 mt-4">Subject Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. Physics"
                      value={question.subject_tag}
                      onChange={e => handleMeta('subject_tag', sanitize(e.target.value))}
                      className={fieldClass('subject_tag')}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1 mt-4">Topic Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. Optics"
                      value={question.topic_tag}
                      onChange={e => handleMeta('topic_tag', sanitize(e.target.value))}
                      className={fieldClass('topic_tag')}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Difficulty Level</label>
                    <div className="flex gap-2">
                      {DIFFICULTIES.map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => handleMeta('difficulty', d)}
                          className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition
                            ${question.difficulty === d
                              ? difficultyColor[d] + ' ring-2 ring-offset-1 ring-current'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Points</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={question.points}
                          onChange={e => handleMeta('points', parseInt(e.target.value) || 1)}
                          onBlur={() => handleBlurField('points')}
                          className={fieldClass('points') + ' text-center'}
                        />
                        <span className="text-xs text-gray-400 whitespace-nowrap">pts</span>
                      </div>
                      {errors.points && <p className="text-xs text-red-500 mt-1">{errors.points}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Est. Time</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={question.expected_time_mins}
                          onChange={e => handleMeta('expected_time_mins', parseInt(e.target.value) || 1)}
                          className={fieldClass('expected_time_mins') + ' text-center'}
                        />
                        <span className="text-xs text-gray-400">min</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleSaveAndAdd}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-60"
              >
                {saving ? 'Saving…' : '+ Save & Add Another'}
              </button>
              <button
                onClick={handleDiscard}
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-60"
              >
                Discard
              </button>
            </div>

            {message && (
              <p className={`text-sm text-center ${message.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>
                {message}
              </p>
            )}
          </div>

          {/* ── RIGHT: Preview panel (1/3 width) ── */}
          <div className="space-y-4">

            {/* Preview header */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-sm font-bold text-gray-700 mb-3">Question Review & Preview</h2>

              {previewQuestion ? (
                /* Show selected saved question */
                <div className="space-y-3">
                  <p className="text-sm text-gray-800 font-medium leading-snug">
                    {previewQuestion.question_text}
                  </p>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p><span className="font-semibold">Subject:</span> {previewQuestion.subject_tag || '—'}</p>
                    <p><span className="font-semibold">Topic:</span> {previewQuestion.topic_tag || '—'}</p>
                    <p><span className="font-semibold">Difficulty:</span> <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${difficultyColor[previewQuestion.difficulty]}`}>{previewQuestion.difficulty}</span></p>
                    <p><span className="font-semibold">Score:</span> {previewQuestion.points} pts · {previewQuestion.expected_time_mins} min</p>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    {previewQuestion.options.map((o, i) => (
                      <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs
                        ${o.is_correct ? 'bg-blue-50 border border-blue-200 text-blue-800 font-semibold' : 'bg-gray-50 text-gray-600'}`}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0
                          ${o.is_correct ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          {OPTION_LABELS[i]}
                        </span>
                        {o.text || <span className="italic text-gray-400">Empty</span>}
                        {o.is_correct && <span className="ml-auto text-blue-500 font-bold">✓</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Current draft live preview */
                <div className="space-y-3">
                  <p className="text-sm text-gray-500 italic leading-snug min-h-[2.5rem]">
                    {question.question_text || 'Your question will appear here…'}
                  </p>
                  {(question.subject_tag || question.topic_tag) && (
                    <div className="text-xs text-gray-400 space-y-0.5">
                      {question.subject_tag && <p>Subject: {question.subject_tag}</p>}
                      {question.topic_tag && <p>Topic: {question.topic_tag}</p>}
                    </div>
                  )}
                  <div className="text-xs space-y-1">
                    <p className="text-gray-400">
                      <span className="font-semibold text-gray-600">Score:</span> {question.points} pts · {question.expected_time_mins} min
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Flow diagram */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Data Flow</h3>
              <div className="flex items-center justify-between text-xs">
                {['Question Block', 'Grading Engine', 'Student & Teacher Results'].map((step, i, arr) => (
                  <React.Fragment key={step}>
                    <div className={`px-2 py-1.5 rounded-lg text-center font-medium
                      ${i === 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                      style={{ fontSize: '10px' }}>
                      {step}
                    </div>
                    {i < arr.length - 1 && <span className="text-gray-300 mx-1">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Saved questions list */}
            {savedQuestions.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Saved Questions ({savedQuestions.length})
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {savedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setPreviewIndex(previewIndex === i ? null : i)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition
                        ${previewIndex === i
                          ? 'border-blue-300 bg-blue-50 text-blue-800'
                          : 'border-gray-100 hover:border-blue-200 hover:bg-gray-50 text-gray-700'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {i + 1}
                        </span>
                        <span className="truncate font-medium">{q.question_text}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 ml-7 text-gray-400">
                        <span className={`px-1.5 py-0.5 rounded text-xs ${difficultyColor[q.difficulty]}`}>{q.difficulty}</span>
                        <span>{q.points} pts</span>
                        {q.subject_tag && <span>· {q.subject_tag}</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  )
}

export default CreateQuestion
