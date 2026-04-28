import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

// ── Constants ──────────────────────────────────────────────────
const OPTION_LABELS = ['A', 'B', 'C', 'D']
const DIFFICULTIES  = ['easy', 'medium', 'hard']
const BASE          = 'http://localhost/ExamSphere/backend'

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

const EMPTY_EXAM = {
  title:             '',
  description:       '',
  subject:           '',
  exam_password:     '',
  start_time:        '',
  end_time:          '',
  duration_minutes:  60,
}

function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// ── Shared sidebar (same as TeacherDashboard) ──────────────────
function Sidebar({ activePath, navigate }) {
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const NAV = [
    { label: 'Dashboard',    path: '/teacher/dashboard',       NavIcon: Icon.Dashboard  },
    { label: 'Create Exam',  path: '/teacher/create-question', NavIcon: Icon.Create     },
    { label: 'Manage Exams', path: '/teacher/manage-exams',    NavIcon: Icon.Manage     },
    { label: 'Questions',    path: '/teacher/questions',       NavIcon: Icon.Questions  },
    { label: 'Students',     path: '/teacher/students',        NavIcon: Icon.Students   },
    { label: 'Results',      path: '/teacher/results',         NavIcon: Icon.Results    },
    { label: 'Profile',      path: '/teacher/profile',         NavIcon: Icon.Profile    },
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
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className={`es-nav-item${activePath === item.path ? ' active' : ''}`}
          >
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
        <button
          className="es-nav-item logout"
          onClick={() => { localStorage.clear(); navigate('/login') }}
        >
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

// ── Difficulty badge colours (CSS-var-safe) ────────────────────
const DIFF_STYLE = {
  easy:   { color: 'var(--green)',  bg: 'rgba(16,185,129,0.10)' },
  medium: { color: 'var(--amber)',  bg: 'rgba(245,158,11,0.10)' },
  hard:   { color: '#ef4444',       bg: 'rgba(239,68,68,0.10)'  },
}

// ── Main component ─────────────────────────────────────────────
export default function CreateQuestion() {
  const navigate  = useNavigate()
  const submitRef = useRef(0)

  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const teacherId = localStorage.getItem('user_id')

  // ── Step state: 'exam' | 'questions' ──────────────────────────
  const [step,        setStep]        = useState('exam')
  const [examData,    setExamData]    = useState(deepClone(EMPTY_EXAM))
  const [examId,      setExamId]      = useState(null)
  const [examSaving,  setExamSaving]  = useState(false)
  const [examMsg,     setExamMsg]     = useState('')
  const [examErrors,  setExamErrors]  = useState({})

  // ── Question state ─────────────────────────────────────────────
  const [question,        setQuestion]        = useState(deepClone(EMPTY_QUESTION))
  const [savedQuestions,  setSavedQuestions]  = useState([])
  const [previewIndex,    setPreviewIndex]    = useState(null)
  const [errors,          setErrors]          = useState({})
  const [touched,         setTouched]         = useState({})
  const [saving,          setSaving]          = useState(false)
  const [message,         setMessage]         = useState('')
  const [metaOpen,        setMetaOpen]        = useState(true)

  const questionNumber = savedQuestions.length + 1

  // ── Exam validation ────────────────────────────────────────────
  const validateExam = (d = examData) => {
    const errs = {}
    if (!d.title.trim())       errs.title       = 'Exam title is required.'
    if (!d.subject.trim())     errs.subject     = 'Subject is required.'
    if (!d.start_time)         errs.start_time  = 'Start time is required.'
    if (!d.end_time)           errs.end_time    = 'End time is required.'
    if (d.start_time && d.end_time && d.end_time <= d.start_time)
      errs.end_time = 'End time must be after start time.'
    if (!d.duration_minutes || d.duration_minutes < 1)
      errs.duration_minutes = 'Duration must be at least 1 minute.'
    return errs
  }

  const handleExamField = (field, value) => {
    const updated = { ...examData, [field]: value }
    setExamData(updated)
    if (examErrors[field]) setExamErrors(validateExam(updated))
  }

  const handleCreateExam = async () => {
    const errs = validateExam()
    if (Object.keys(errs).length > 0) { setExamErrors(errs); return }
    setExamSaving(true)
    setExamMsg('')
    try {
      const res  = await fetch(`${BASE}/exam/create_exam.php`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...examData, teacher_id: teacherId }),
      })
      const data = await res.json()
      if (data.success) {
        setExamId(data.exam_id)
        setStep('questions')
      } else {
        setExamMsg(data.message || 'Failed to create exam.')
      }
    } catch {
      setExamMsg('Could not connect to server.')
    } finally {
      setExamSaving(false)
    }
  }

  // ── Question validation ────────────────────────────────────────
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

  const handleQuestionText = (e) => {
    const updated = { ...question, question_text: e.target.value }
    setQuestion(updated)
    if (touched.question_text) setErrors(validate(updated))
  }

  const handleOptionText = (index, value) => {
    const opts    = question.options.map((o, i) => i === index ? { ...o, text: sanitize(value) } : o)
    const updated = { ...question, options: opts }
    setQuestion(updated)
    if (touched.options) setErrors(validate(updated))
  }

  const handleCorrectAnswer = (index) => {
    const opts    = question.options.map((o, i) => ({ ...o, is_correct: i === index }))
    const updated = { ...question, options: opts }
    setQuestion(updated)
    if (touched.correct) setErrors(validate(updated))
  }

  const handleMeta = (field, value) => setQuestion(q => ({ ...q, [field]: value }))

  const handleBlurField = (field) => {
    setTouched(t => ({ ...t, [field]: true }))
    setErrors(validate())
  }

  // ── Save & Add Another ─────────────────────────────────────────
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

      // ✅ FIX: include exam_id so the backend can INSERT into the right exam
      const payload = {
        ...question,
        exam_id:        examId,
        question_order: questionNumber,
        teacher_id:     teacherId,
      }

      const res = await fetch(`${BASE}/exam/create_question.php`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify(payload),
      })
      clearTimeout(timeout)
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()

      if (data.success) {
        setSavedQuestions(prev => [
          ...prev,
          { ...question, question_id: data.question_id, order: questionNumber },
        ])
        setPreviewIndex(savedQuestions.length)
        setQuestion(deepClone(EMPTY_QUESTION))
        setTouched({})
        setErrors({})
        setMessage('Question #' + questionNumber + ' saved!')
      } else {
        setMessage(data.message || 'Failed to save question.')
      }
    } catch (err) {
      setMessage(err.name === 'AbortError' ? 'Request timed out.' : 'Could not connect to server.')
    } finally {
      if (thisSubmit === submitRef.current) setSaving(false)
    }
  }

  const handleDiscard = () => {
    setQuestion(deepClone(EMPTY_QUESTION))
    setTouched({})
    setErrors({})
    setMessage('')
    setPreviewIndex(null)
  }

  const previewQuestion = previewIndex !== null ? savedQuestions[previewIndex] : null

  // ── Input style helper — pure inline, no Tailwind dependency ──
  const inputSty = (hasErr) => ({
    width: '100%',
    padding: '9px 12px',
    borderRadius: 8,
    border: `1.5px solid ${hasErr ? '#ef4444' : 'var(--border, #e2e8f0)'}`,
    background: 'var(--bg-card, #fff)',
    color: 'var(--text-main, #0f172a)',
    fontSize: 13,
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color .15s',
  })
  // keep inputCls as a no-op so JSX refs compile without error
  const inputCls = () => ''

  // Shared label + error styles
  const LBL = { fontSize: 12, fontWeight: 600, color: 'var(--text-sub, #475569)', display: 'block', marginBottom: 2 }
  const ERR = { fontSize: 11, color: '#ef4444', marginTop: 3 }

  // ── STEP 1: Create Exam ────────────────────────────────────────
  if (step === 'exam') {
    return (
      <div className="dashboard-app">
        <div className="es-layout">
          <Sidebar activePath="/teacher/create-question" navigate={navigate} />
          <div className="es-main">
            <header className="es-header">
              <span className="es-header-title">Create Exam</span>
              <div className="es-avatar">{firstName[0]}</div>
            </header>
            <div className="es-content">
              <div>
                <h1 className="es-page-title">New Exam</h1>
                <p className="es-page-sub">Fill in the exam details before adding questions.</p>
              </div>

              <div className="es-card" style={{ maxWidth: 640 }}>
                <div className="es-card-header">
                  <span className="es-card-title">Exam Details</span>
                </div>
                <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Title */}
                  <div>
                    <label style={LBL}>Exam Title <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Midterm Physics Exam"
                      value={examData.title}
                      onChange={e => handleExamField('title', e.target.value)}
                      style={{ ...inputSty(examErrors.title), marginTop: 4 }}
                    />
                    {examErrors.title && <p style={ERR}>{examErrors.title}</p>}
                  </div>

                  {/* Subject */}
                  <div>
                    <label style={LBL}>Subject <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Physics"
                      value={examData.subject}
                      onChange={e => handleExamField('subject', e.target.value)}
                      style={{ ...inputSty(examErrors.subject), marginTop: 4 }}
                    />
                    {examErrors.subject && <p style={ERR}>{examErrors.subject}</p>}
                  </div>

                  {/* Description */}
                  <div>
                    <label style={LBL}>Description</label>
                    <textarea
                      rows={3}
                      placeholder="Optional description for students"
                      value={examData.description}
                      onChange={e => handleExamField('description', e.target.value)}
                      style={{ ...inputSty(false), marginTop: 4, resize: 'none' }}
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label style={LBL}>Exam Password</label>
                    <input
                      type="text"
                      placeholder="Access code students enter before starting"
                      value={examData.exam_password}
                      onChange={e => handleExamField('exam_password', e.target.value)}
                      style={{ ...inputSty(false), marginTop: 4 }}
                    />
                  </div>

                  {/* Start / End */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={LBL}>Start Time <span style={{ color: '#ef4444' }}>*</span></label>
                      <input
                        type="datetime-local"
                        value={examData.start_time}
                        onChange={e => handleExamField('start_time', e.target.value)}
                        style={{ ...inputSty(examErrors.start_time), marginTop: 4 }}
                      />
                      {examErrors.start_time && <p style={ERR}>{examErrors.start_time}</p>}
                    </div>
                    <div>
                      <label style={LBL}>End Time <span style={{ color: '#ef4444' }}>*</span></label>
                      <input
                        type="datetime-local"
                        value={examData.end_time}
                        onChange={e => handleExamField('end_time', e.target.value)}
                        style={{ ...inputSty(examErrors.end_time), marginTop: 4 }}
                      />
                      {examErrors.end_time && <p style={ERR}>{examErrors.end_time}</p>}
                    </div>
                  </div>

                  {/* Duration */}
                  <div style={{ maxWidth: 180 }}>
                    <label style={LBL}>Duration (minutes) <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      type="number"
                      min={1}
                      max={360}
                      value={examData.duration_minutes}
                      onChange={e => handleExamField('duration_minutes', parseInt(e.target.value) || 1)}
                      style={{ ...inputSty(examErrors.duration_minutes), marginTop: 4 }}
                    />
                    {examErrors.duration_minutes && <p style={ERR}>{examErrors.duration_minutes}</p>}
                  </div>

                  {examMsg && (
                    <p style={{ fontSize: 13, color: '#ef4444', marginTop: 4 }}>{examMsg}</p>
                  )}

                  <button
                    onClick={handleCreateExam}
                    disabled={examSaving}
                    className="es-btn-start"
                    style={{ alignSelf: 'flex-start', padding: '10px 28px', fontSize: 14 }}
                  >
                    {examSaving ? 'Creating…' : 'Create Exam & Add Questions →'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── STEP 2: Add Questions ──────────────────────────────────────
  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar activePath="/teacher/create-question" navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Add Questions</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Exam ID #{examId}
              </span>
              <div className="es-avatar">{firstName[0]}</div>
            </div>
          </header>

          <div className="es-content">
            <div>
              <h1 className="es-page-title">
                {examData.title}
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginLeft: 10 }}>
                  {examData.subject}
                </span>
              </h1>
              <p className="es-page-sub">
                {savedQuestions.length > 0
                  ? `${savedQuestions.length} question${savedQuestions.length !== 1 ? 's' : ''} saved · Adding Question #${questionNumber}`
                  : 'Build your exam question by question'}
              </p>
            </div>

            <div className="es-grid" style={{ gridTemplateColumns: '1fr 290px' }}>

              {/* ── LEFT: Question editor ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                {/* Question text */}
                <div className="es-card">
                  <div style={{ padding: '20px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                      <span className="es-score-badge" style={{ color: 'var(--accent)', background: 'rgba(99,102,241,0.10)' }}>
                        Question #{questionNumber}
                      </span>
                      {savedQuestions.length > 0 && (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {savedQuestions.length} saved before this
                        </span>
                      )}
                    </div>

                    <label style={LBL}>Question Text</label>
                    <textarea
                      rows={4}
                      placeholder="Type your question here… e.g. What is the capital of France?"
                      value={question.question_text}
                      onChange={handleQuestionText}
                      onBlur={() => handleBlurField('question_text')}
                      style={{ ...inputSty(errors.question_text), marginTop: 6, resize: 'none', width: '100%' }}
                    />
                    {errors.question_text && <p style={ERR}>{errors.question_text}</p>}
                  </div>
                </div>

                {/* Options */}
                <div className="es-card">
                  <div style={{ padding: '20px 24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <label style={{ ...LBL, marginBottom: 0 }}>Multiple Choice Options</label>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Click a circle to mark correct</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {question.options.map((opt, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

                          {/* Correct radio */}
                          <button
                            type="button"
                            onClick={() => handleCorrectAnswer(i)}
                            style={{
                              width: 30, height: 30, borderRadius: '50%',
                              border: opt.is_correct ? 'none' : '2px solid var(--border)',
                              background: opt.is_correct ? 'var(--accent)' : 'transparent',
                              color: opt.is_correct ? '#fff' : 'var(--text-muted)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              flexShrink: 0, cursor: 'pointer', fontSize: 11, fontWeight: 700,
                              transition: 'all .15s',
                            }}
                            title="Mark as correct"
                          >
                            {opt.is_correct ? '✓' : OPTION_LABELS[i]}
                          </button>

                          {/* Label badge */}
                          <span style={{
                            width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 11, fontWeight: 700,
                            background: opt.is_correct ? 'rgba(99,102,241,0.12)' : 'var(--bg-hover)',
                            color: opt.is_correct ? 'var(--accent)' : 'var(--text-muted)',
                          }}>
                            {OPTION_LABELS[i]}
                          </span>

                          {/* Text input */}
                          <input
                            type="text"
                            placeholder={`Option ${OPTION_LABELS[i]}`}
                            value={opt.text}
                            onChange={e => handleOptionText(i, e.target.value)}
                            onBlur={() => handleBlurField('options')}
                            style={{ ...inputSty(errors.options && !opt.text.trim()), flex: 1 }}
                          />
                        </div>
                      ))}
                    </div>

                    {errors.options  && <p style={{ ...ERR, marginTop: 8 }}>{errors.options}</p>}
                    {errors.correct  && <p style={ERR}>{errors.correct}</p>}

                    {question.options.some(o => o.is_correct) && (
                      <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                        <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✓</span>
                        Correct: Option {question.options.find(o => o.is_correct)?.label}
                      </div>
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <div className="es-card" style={{ overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setMetaOpen(v => !v)}
                    style={{
                      width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '14px 24px', background: 'none', border: 'none',
                      fontSize: 13, fontWeight: 600, color: 'var(--text-sub)', cursor: 'pointer',
                    }}
                  >
                    <span>Advanced Metadata</span>
                    <span style={{ transform: metaOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
                  </button>

                  {metaOpen && (
                    <div style={{ padding: '0 24px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, borderTop: '1px solid var(--border)' }}>

                      <div style={{ marginTop: 12 }}>
                        <label style={LBL}>Subject Tag</label>
                        <input
                          type="text"
                          placeholder="e.g. Physics"
                          value={question.subject_tag}
                          onChange={e => handleMeta('subject_tag', sanitize(e.target.value))}
                          style={{ ...inputSty(false), marginTop: 4 }}
                        />
                      </div>
                      <div style={{ marginTop: 12 }}>
                        <label style={LBL}>Topic Tag</label>
                        <input
                          type="text"
                          placeholder="e.g. Optics"
                          value={question.topic_tag}
                          onChange={e => handleMeta('topic_tag', sanitize(e.target.value))}
                          style={{ ...inputSty(false), marginTop: 4 }}
                        />
                      </div>

                      <div>
                        <label style={LBL}>Difficulty</label>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                          {DIFFICULTIES.map(d => {
                            const s = DIFF_STYLE[d]
                            const active = question.difficulty === d
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => handleMeta('difficulty', d)}
                                style={{
                                  flex: 1, padding: '6px 0', borderRadius: 8,
                                  border: active ? `2px solid ${s.color}` : '2px solid transparent',
                                  background: active ? s.bg : 'var(--bg-hover)',
                                  color: active ? s.color : 'var(--text-muted)',
                                  fontSize: 11, fontWeight: 600, cursor: 'pointer',
                                  textTransform: 'capitalize', transition: 'all .15s',
                                }}
                              >
                                {d}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>
                          <label style={LBL}>Points</label>
                          <input
                            type="number"
                            min={1} max={100}
                            value={question.points}
                            onChange={e => handleMeta('points', parseInt(e.target.value) || 1)}
                            onBlur={() => handleBlurField('points')}
                            style={{ ...inputSty(errors.points), marginTop: 4, textAlign: 'center' }}
                          />
                          {errors.points && <p style={ERR}>{errors.points}</p>}
                        </div>
                        <div>
                          <label style={LBL}>Est. Time (min)</label>
                          <input
                            type="number"
                            min={1} max={60}
                            value={question.expected_time_mins}
                            onChange={e => handleMeta('expected_time_mins', parseInt(e.target.value) || 1)}
                            style={{ ...inputSty(false), marginTop: 4, textAlign: 'center' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={handleSaveAndAdd}
                    disabled={saving}
                    className="es-btn-start"
                    style={{ flex: 1, padding: '11px 0', fontSize: 14 }}
                  >
                    {saving ? 'Saving…' : '+ Save & Add Another'}
                  </button>
                  <button
                    onClick={handleDiscard}
                    disabled={saving}
                    style={{
                      padding: '11px 20px', borderRadius: 8, border: '1px solid var(--border)',
                      background: 'var(--bg-card)', color: 'var(--text-sub)',
                      fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Discard
                  </button>
                </div>

                {message && (
                  <p style={{
                    fontSize: 13, textAlign: 'center', padding: '8px 12px', borderRadius: 8,
                    color: message.includes('saved') ? 'var(--green)' : '#ef4444',
                    background: message.includes('saved') ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                  }}>
                    {message}
                  </p>
                )}
              </div>

              {/* ── RIGHT: Preview panel ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                {/* Preview */}
                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Live Preview</span>
                  </div>
                  <div style={{ padding: '14px 20px' }}>
                    {previewQuestion ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <p style={{ fontSize: 13, color: 'var(--text-sub)', fontWeight: 500, lineHeight: 1.5 }}>
                          {previewQuestion.question_text}
                        </p>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span><b>Subject:</b> {previewQuestion.subject_tag || '—'}</span>
                          <span><b>Topic:</b>   {previewQuestion.topic_tag   || '—'}</span>
                          <span>
                            <b>Difficulty:</b>{' '}
                            <span style={{ ...DIFF_STYLE[previewQuestion.difficulty], padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>
                              {previewQuestion.difficulty}
                            </span>
                          </span>
                          <span><b>Score:</b> {previewQuestion.points} pts · {previewQuestion.expected_time_mins} min</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                          {previewQuestion.options.map((o, i) => (
                            <div
                              key={i}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '7px 10px', borderRadius: 8, fontSize: 12,
                                background: o.is_correct ? 'rgba(99,102,241,0.08)' : 'var(--bg-hover)',
                                border: o.is_correct ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                                color: o.is_correct ? 'var(--accent)' : 'var(--text-sub)',
                                fontWeight: o.is_correct ? 600 : 400,
                              }}
                            >
                              <span style={{
                                width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 10, fontWeight: 700,
                                background: o.is_correct ? 'var(--accent)' : 'var(--border)',
                                color: o.is_correct ? '#fff' : 'var(--text-muted)',
                              }}>{OPTION_LABELS[i]}</span>
                              {o.text || <i style={{ color: 'var(--text-muted)' }}>Empty</i>}
                              {o.is_correct && <span style={{ marginLeft: 'auto', fontSize: 12 }}>✓</span>}
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => setPreviewIndex(null)}
                          style={{ fontSize: 11, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginTop: 4 }}
                        >
                          ← Back to draft
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', minHeight: 40 }}>
                          {question.question_text || 'Your question will appear here…'}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {question.points} pts · {question.expected_time_mins} min · {question.difficulty}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Saved list */}
                {savedQuestions.length > 0 && (
                  <div className="es-card">
                    <div className="es-card-header">
                      <span className="es-card-title">Saved Questions ({savedQuestions.length})</span>
                    </div>
                    <div style={{ padding: '8px 12px 16px', display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
                      {savedQuestions.map((q, i) => {
                        const s = DIFF_STYLE[q.difficulty]
                        return (
                          <button
                            key={i}
                            onClick={() => setPreviewIndex(previewIndex === i ? null : i)}
                            style={{
                              textAlign: 'left', padding: '9px 12px', borderRadius: 8,
                              border: previewIndex === i ? '1px solid var(--accent)' : '1px solid var(--border)',
                              background: previewIndex === i ? 'rgba(99,102,241,0.06)' : 'var(--bg-hover)',
                              cursor: 'pointer', transition: 'all .15s',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{
                                width: 20, height: 20, borderRadius: '50%',
                                background: 'var(--accent)', color: '#fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 10, fontWeight: 700, flexShrink: 0,
                              }}>{i + 1}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-sub)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {q.question_text}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 4, marginLeft: 28 }}>
                              <span style={{ ...s, padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>{q.difficulty}</span>
                              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{q.points} pts</span>
                              {q.subject_tag && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>· {q.subject_tag}</span>}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Done button */}
                {savedQuestions.length > 0 && (
                  <button
                    onClick={() => navigate('/teacher/manage-exams')}
                    style={{
                      padding: '11px 0', borderRadius: 8, border: 'none',
                      background: 'var(--green)', color: '#fff',
                      fontSize: 13, fontWeight: 700, cursor: 'pointer', width: '100%',
                    }}
                  >
                    Done — View Exam →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
