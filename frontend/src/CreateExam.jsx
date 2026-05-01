import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

const DIFFICULTIES  = ['easy', 'medium', 'hard']
const BASE          = 'http://localhost/ExamSphere/backend'

const EMPTY_QUESTION = {
  question_text: '',
  points: 5,
  subject_tag: '',
  topic_tag: '',
  difficulty: 'medium',
  expected_time_mins: 2,
  options: [
    { label: 'A', text: '', is_correct: false },
    { label: 'B', text: '', is_correct: false },
  ],
}

function Sidebar({ activePath, navigate }) {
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
            className={`es-nav-item${activePath === item.path ? ' active' : ''}`}>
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
          onClick={() => { localStorage.clear(); navigate('/login') }}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

const LBL = { fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', display: 'block', marginBottom: 5 }
const ERR = { fontSize: 11, color: '#ef4444', marginTop: 3 }

export default function CreateExam() {
  const navigate  = useNavigate()
  const submitRef = useRef(0)
  const teacherId = localStorage.getItem('user_id')
  const firstName = localStorage.getItem('first_name') || 'Teacher'

  const [exam,      setExam]      = useState({
    title: '', description: '', subject: '', exam_password: '',
    start_time: '', end_time: '', duration_minutes: '60',   // string now
  })
  const [examErrors, setExamErrors] = useState({})

  const [questions,   setQuestions]   = useState([])
  const [qDraft,      setQDraft]      = useState(JSON.parse(JSON.stringify(EMPTY_QUESTION)))
  const [qErrors,     setQErrors]     = useState({})
  const [qTouched,    setQTouched]    = useState({})
  const [questionMsg, setQuestionMsg] = useState('')
  const [saving,      setSaving]      = useState(false)

  const [publishing, setPublishing] = useState(false)
  const [examId,     setExamId]     = useState(null)
  const [globalMsg,  setGlobalMsg]  = useState('')

  const validateExam = () => {
    const e = {}
    if (!exam.title.trim())   e.title = 'Title is required'
    if (!exam.subject.trim()) e.subject = 'Subject is required'
    if (!exam.start_time)     e.start_time = 'Start time is required'
    if (!exam.end_time)       e.end_time = 'End time is required'
    if (exam.start_time && exam.end_time && exam.end_time <= exam.start_time)
      e.end_time = 'End must be after start'
    const dur = parseInt(exam.duration_minutes, 10)
    if (isNaN(dur) || dur < 1)
      e.duration_minutes = 'Duration must be at least 1 minute'
    setExamErrors(e)
    return Object.keys(e).length === 0
  }

  const validateQuestion = (q = qDraft) => {
    const e = {}
    if (!q.question_text.trim()) e.question_text = 'Required'
    if (q.options.length < 2) e.options = 'At least 2 options required'
    else if (!q.options.every(o => o.text.trim())) e.options = 'All options must be filled'
    if (!q.options.some(o => o.is_correct)) e.correct = 'Select the correct answer'
    setQErrors(e)
    return Object.keys(e).length === 0
  }

  const handleExamField = (field, value) => {
    setExam(prev => ({ ...prev, [field]: value }))
    // re-validate if already showing error
    if (examErrors[field]) setExamErrors(validateExam())
  }

  const handleOptionText = (idx, val) => {
    const opts = [...qDraft.options]
    opts[idx] = { ...opts[idx], text: val }
    setQDraft(prev => ({ ...prev, options: opts }))
    if (qTouched.options) validateQuestion({ ...qDraft, options: opts })
  }

  const handleCorrectAnswer = (idx) => {
    const opts = qDraft.options.map((o, i) => ({ ...o, is_correct: i === idx }))
    setQDraft(prev => ({ ...prev, options: opts }))
    if (qTouched.correct) validateQuestion({ ...qDraft, options: opts })
  }

  const addOption = () => {
    if (qDraft.options.length >= 8) return
    const nextLabel = String.fromCharCode(65 + qDraft.options.length)
    setQDraft(prev => ({
      ...prev,
      options: [...prev.options, { label: nextLabel, text: '', is_correct: false }]
    }))
  }

  const removeOption = (idx) => {
    if (qDraft.options.length <= 2) return
    const opts = qDraft.options.filter((_, i) => i !== idx)
    const newOpts = opts.map((opt, i) => ({ ...opt, label: String.fromCharCode(65 + i) }))
    setQDraft(prev => ({ ...prev, options: newOpts }))
  }

  const handleSaveQuestion = () => {
    setQTouched({ question_text: true, options: true, correct: true })
    if (!validateQuestion()) return
    setQuestions(prev => [...prev, { ...qDraft }])
    setQDraft(JSON.parse(JSON.stringify(EMPTY_QUESTION)))
    setQErrors({})
    setQTouched({})
    setQuestionMsg('Question added. Total: ' + (questions.length + 1))
    setTimeout(() => setQuestionMsg(''), 2000)
  }

  const handleRemoveQuestion = (index) => {
    setQuestions(prev => prev.filter((_, i) => i !== index))
  }

  const handlePublish = async () => {
    if (!validateExam()) return
    if (questions.length === 0) {
      setGlobalMsg('Add at least one question.')
      return
    }
    setPublishing(true)
    setGlobalMsg('')
    const payload = {
      teacher_id: teacherId,
      title: exam.title,
      description: exam.description,
      subject: exam.subject,
      exam_password: exam.exam_password,
      start_time: exam.start_time,
      end_time: exam.end_time,
      duration_minutes: parseInt(exam.duration_minutes, 10), // back to number
      questions: questions.map((q, idx) => ({
        ...q,
        question_order: idx + 1,
      })),
    }
    try {
      const res  = await fetch(`${BASE}/teacher/create_exam.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        setExamId(data.exam_id)
        setGlobalMsg('Exam published successfully!')
        setTimeout(() => navigate('/teacher/manage-exams'), 1500)
      } else {
        setGlobalMsg(data.message || 'Failed to create exam.')
      }
    } catch {
      setGlobalMsg('Could not connect to server.')
    } finally {
      setPublishing(false)
    }
  }

  const LABEL_STYLE = (isCorrect) => ({
    width: 28, height: 28, borderRadius: '50%',
    border: isCorrect ? 'none' : '2px solid var(--border)',
    background: isCorrect ? 'var(--accent)' : 'transparent',
    color: isCorrect ? '#fff' : 'var(--text-muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', fontSize: 12, fontWeight: 700, flexShrink: 0,
  })

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar activePath="/teacher/create-exam" navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">Create Exam</span>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          <div className="es-content">
            <div>
              <h1 className="es-page-title">New Exam</h1>
              <p className="es-page-sub">Fill in exam details and add questions below.</p>
            </div>

            {globalMsg && (
              <div style={{
                padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                background: globalMsg.includes('success') ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                color: globalMsg.includes('success') ? '#10b981' : '#ef4444',
              }}>{globalMsg}</div>
            )}

            {/* Exam details card */}
            <div className="es-card">
              <div className="es-card-header">
                <span className="es-card-title">Exam Details</span>
              </div>
              <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={LBL}>Exam Title *</label>
                  <input type="text" value={exam.title} onChange={e => handleExamField('title', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                  {examErrors.title && <p style={ERR}>{examErrors.title}</p>}
                </div>
                <div>
                  <label style={LBL}>Subject *</label>
                  <input type="text" value={exam.subject} onChange={e => handleExamField('subject', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                  {examErrors.subject && <p style={ERR}>{examErrors.subject}</p>}
                </div>
                <div>
                  <label style={LBL}>Exam Password</label>
                  <input type="text" value={exam.exam_password} onChange={e => handleExamField('exam_password', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                </div>
                <div>
                  <label style={LBL}>Start Time *</label>
                  <input type="datetime-local" value={exam.start_time} onChange={e => handleExamField('start_time', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                  {examErrors.start_time && <p style={ERR}>{examErrors.start_time}</p>}
                </div>
                <div>
                  <label style={LBL}>End Time *</label>
                  <input type="datetime-local" value={exam.end_time} onChange={e => handleExamField('end_time', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                  {examErrors.end_time && <p style={ERR}>{examErrors.end_time}</p>}
                </div>
                <div>
                  <label style={LBL}>Duration (minutes) *</label>
                  <input type="number" value={exam.duration_minutes} onChange={e => handleExamField('duration_minutes', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)' }} />
                  {examErrors.duration_minutes && <p style={ERR}>{examErrors.duration_minutes}</p>}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={LBL}>Description</label>
                  <textarea rows={2} value={exam.description} onChange={e => handleExamField('description', e.target.value)}
                    style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                      color:'var(--text)', background:'var(--bg)', resize:'vertical' }} />
                </div>
              </div>
            </div>

            {/* Questions section */}
            <div className="es-card">
              <div className="es-card-header">
                <span className="es-card-title">Questions ({questions.length})</span>
                <span style={{ fontSize:12, color:'var(--text-muted)' }}>
                  {questions.length > 0 ? questions.reduce((s,q)=> s + (q.points||0), 0) : 0} total points
                </span>
              </div>
              <div style={{ padding:'20px 24px' }}>
                {/* Saved question list */}
                {questions.length > 0 && (
                  <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
                    {questions.map((q, i) => (
                      <div key={i} style={{
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        padding:'8px 12px', borderRadius:8, background:'var(--bg)',
                        border:'1px solid var(--border)', fontSize:13, color:'var(--text-sub)'
                      }}>
                        <span><b>Q{i+1}:</b> {q.question_text.substring(0,50)}…</span>
                        <button onClick={() => handleRemoveQuestion(i)}
                          style={{ background:'none', border:'none', color:'#ef4444', cursor:'pointer', fontWeight:600, fontSize:13 }}>
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add question form */}
                <div style={{ borderTop:'1px solid var(--border)', paddingTop:16 }}>
                  <h4 style={{ fontSize:14, fontWeight:700, color:'var(--text)', marginBottom:14 }}>New Question</h4>

                  <div style={{ marginBottom:12 }}>
                    <label style={LBL}>Question Text</label>
                    <textarea rows={3} value={qDraft.question_text}
                      onChange={e => setQDraft({...qDraft, question_text: e.target.value})}
                      style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                        color:'var(--text)', background:'var(--bg)', resize:'vertical' }} />
                    {qErrors.question_text && <p style={ERR}>{qErrors.question_text}</p>}
                  </div>

                  <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between' }}>
                      <span style={{ fontSize:12, color:'var(--text-muted)' }}>Options</span>
                      <span style={{ fontSize:11, color:'var(--text-muted)' }}>Click circle to mark correct</span>
                    </div>
                    {qDraft.options.map((opt, i) => (
                      <div key={i} style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <button
                          type="button"
                          onClick={() => handleCorrectAnswer(i)}
                          style={LABEL_STYLE(opt.is_correct)}
                        >
                          {opt.is_correct ? '✓' : opt.label}
                        </button>
                        <span style={{
                          width: 24, height: 24, borderRadius: 6, display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:11, fontWeight:700, background:'var(--bg-hover)',
                          color: opt.is_correct ? 'var(--accent)' : 'var(--text-muted)',
                          flexShrink:0
                        }}>
                          {opt.label}
                        </span>
                        <input type="text" value={opt.text}
                          onChange={e => handleOptionText(i, e.target.value)}
                          style={{ flex:1, padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                            color:'var(--text)', background:'var(--bg)' }} />
                        {qDraft.options.length > 2 && (
                          <button onClick={() => removeOption(i)}
                            style={{ background:'none', border:'none', color:'#ef4444', cursor:'pointer', fontSize:13, padding:0 }}>
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    {qErrors.options && <p style={ERR}>{qErrors.options}</p>}
                    {qErrors.correct && <p style={ERR}>{qErrors.correct}</p>}
                    {qDraft.options.length < 8 && (
                      <button onClick={addOption}
                        style={{
                          alignSelf:'flex-start', padding:'4px 12px', borderRadius:6,
                          border:'1px dashed var(--border)', background:'transparent',
                          color:'var(--text-muted)', fontSize:12, fontWeight:600,
                          cursor:'pointer', fontFamily:"'DM Sans', sans-serif"
                        }}>
                        + Add Option
                      </button>
                    )}
                  </div>

                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
                    <div>
                      <label style={LBL}>Points</label>
                      <input type="number" min={1} value={qDraft.points}
                        onChange={e => setQDraft({...qDraft, points: parseInt(e.target.value)||1})}
                        style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                          color:'var(--text)', background:'var(--bg)' }} />
                    </div>
                    <div>
                      <label style={LBL}>Difficulty</label>
                      <select value={qDraft.difficulty} onChange={e => setQDraft({...qDraft, difficulty: e.target.value})}
                        style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border)',
                          color:'var(--text)', background:'var(--bg)' }}>
                        {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div style={{ display:'flex', gap:10 }}>
                    <button onClick={handleSaveQuestion}
                      className="es-btn-start" style={{ padding:'10px 20px', fontSize:13 }}>
                      + Add Question
                    </button>
                    {questionMsg && <span style={{ fontSize:13, color:'var(--green)', alignSelf:'center' }}>{questionMsg}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Publish button */}
            <div style={{ display:'flex', justifyContent:'flex-end' }}>
              <button
                onClick={handlePublish}
                disabled={publishing || questions.length === 0}
                className="es-btn-start"
                style={{ padding:'12px 36px', fontSize:14, opacity: publishing ? 0.6 : 1 }}>
                {publishing ? 'Publishing…' : 'Publish Exam'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
