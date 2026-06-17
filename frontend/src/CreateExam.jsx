import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'
import { clearSessionPreservingOnboarding } from './profileUtils'

const DIFFICULTIES  = ['easy', 'medium', 'hard']
const BASE          = 'http://localhost/ExamSphere/backend'

// Use a factory function to absolutely guarantee fresh references and prevent option bleed-over
const getEmptyQuestion = () => ({
  question_text: '',
  points: 5,
  subject_tag: '',
  topic_tag: '',
  difficulty: 'medium',
  expected_time_mins: 2,
  options: [
    { label: 'A', option_label: 'A', text: '', option_text: '', is_correct: false },
    { label: 'B', option_label: 'B', text: '', option_text: '', is_correct: false },
  ],
})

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
          onClick={() => { clearSessionPreservingOnboarding(); navigate('/login') }}>
          <Icon.Logout className="es-nav-icon" /> Logout
        </button>
      </div>
    </aside>
  )
}

const LBL = { fontSize: 13, fontWeight: 600, color: 'var(--text-sub)', display: 'block', marginBottom: 6 }
const ERR = { fontSize: 12, color: '#ef4444', marginTop: 4, fontWeight: 500 }
const INPUT_STYLE = { 
  width: '100%', padding: '10px 14px', borderRadius: 10, 
  border: '1px solid var(--border)', color: 'var(--text)', 
  background: 'var(--bg)', fontSize: 14, outline: 'none', transition: 'border 0.2s'
}

export default function CreateExam() {
  const { examId } = useParams()
  const isEditing = !!examId
  const navigate  = useNavigate()
  const teacherId = localStorage.getItem('user_id')
  const firstName = localStorage.getItem('first_name') || 'Teacher'

  const [exam, setExam] = useState({
    title: '', description: '', subject: '', exam_password: '',
    start_time: '', end_time: '', duration_minutes: '60',
    passing_grade: '50',
  })
  const [examErrors, setExamErrors] = useState({})

  const [questions,   setQuestions]   = useState([])
  const [qDraft,      setQDraft]      = useState(getEmptyQuestion())
  const [qErrors,     setQErrors]     = useState({})
  const [qTouched,    setQTouched]    = useState({})
  const [questionMsg, setQuestionMsg] = useState('')
  const [loadingExam, setLoadingExam] = useState(isEditing)

  const [editingIndex, setEditingIndex] = useState(null)

  const [publishing, setPublishing] = useState(false)
  const [globalMsg,  setGlobalMsg]  = useState('')
  const [showPreview, setShowPreview] = useState(false)

  // ── Fetch existing exam for editing ──────────────────────
  useEffect(() => {
    if (!isEditing) return
    setLoadingExam(true)
    fetch(`${BASE}/exam/get_exam.php?exam_id=${examId}&include_questions=1`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          const e = data.exam
          setExam({
            title: e.title || '',
            description: e.description || '',
            subject: e.subject || '',
            exam_password: e.exam_password || '',
            start_time: e.start_time ? e.start_time.replace(' ', 'T').substring(0, 16) : '',
            end_time: e.end_time ? e.end_time.replace(' ', 'T').substring(0, 16) : '',
            duration_minutes: e.duration_minutes || '60',
            passing_grade: e.passing_grade || '50',
          })
          
          const qs = (data.questions || []).map(q => ({
            ...q,
            options: (q.options || []).map(o => ({
              ...o,
              text: o.option_text || o.text || '',
              label: o.option_label || o.label || ''
            }))
          }))
          setQuestions(qs)
        } else {
          setGlobalMsg('Could not load exam data.')
        }
      })
      .catch(() => setGlobalMsg('Error connecting to server.'))
      .finally(() => setLoadingExam(false))
  }, [examId, isEditing])

  const validateExam = () => {
    const e = {}
    if (!exam.title.trim())   e.title = 'Title is required'
    if (!exam.subject.trim()) e.subject = 'Subject is required'
    if (!exam.exam_password.trim()) e.exam_password = 'Password is required'
    if (!exam.start_time)     e.start_time = 'Start time is required'
    if (!exam.end_time)       e.end_time = 'End time is required'
    if (exam.start_time && exam.end_time && exam.end_time <= exam.start_time)
      e.end_time = 'End must be after start'
    const dur = parseInt(exam.duration_minutes, 10)
    if (isNaN(dur) || dur < 1)
      e.duration_minutes = 'Duration must be at least 1 minute'
    const pg = parseFloat(exam.passing_grade)
    if (isNaN(pg) || pg < 1 || pg > 100)
      e.passing_grade = 'Must be between 1 and 100'
    setExamErrors(e)
    return Object.keys(e).length === 0
  }

  const validateQuestion = (q = qDraft) => {
    const e = {}
    if (!q.question_text.trim()) e.question_text = 'Required'
    if (q.options.length < 2) e.options = 'At least 2 options required'
    else if (!q.options.every(o => (o.text || o.option_text || '').trim())) e.options = 'All options must be filled'
    if (!q.options.some(o => o.is_correct)) e.correct = 'Select the correct answer'
    setQErrors(e)
    return Object.keys(e).length === 0
  }

  const handleExamField = (field, value) => {
    setExam(prev => ({ ...prev, [field]: value }))
    if (examErrors[field]) setExamErrors(validateExam())
  }

  const handleOptionText = (idx, val) => {
    const opts = [...qDraft.options]
    opts[idx] = { ...opts[idx], text: val, option_text: val }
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
      options: [...prev.options, { label: nextLabel, option_label: nextLabel, text: '', option_text: '', is_correct: false }]
    }))
  }

  const removeOption = (idx) => {
    if (qDraft.options.length <= 2) return
    const opts = qDraft.options.filter((_, i) => i !== idx)
    const newOpts = opts.map((opt, i) => {
      const label = String.fromCharCode(65 + i)
      return { ...opt, label: label, option_label: label }
    })
    setQDraft(prev => ({ ...prev, options: newOpts }))
  }

  // ── Save / Update / Cancel ───────────────────────────────
  const handleSaveQuestion = () => {
    setQTouched({ question_text: true, options: true, correct: true })
    if (!validateQuestion()) return
    setQuestions(prev => [...prev, { ...qDraft }])
    setQDraft(getEmptyQuestion())
    setQErrors({})
    setQTouched({})
    setEditingIndex(null)
    setQuestionMsg('Question added. Total: ' + (questions.length + 1))
    setTimeout(() => setQuestionMsg(''), 2500)
  }

  const handleUpdateQuestion = () => {
    setQTouched({ question_text: true, options: true, correct: true })
    if (!validateQuestion()) return
    const updated = [...questions]
    updated[editingIndex] = { ...qDraft }
    setQuestions(updated)
    setQDraft(getEmptyQuestion())
    setQErrors({})
    setQTouched({})
    setEditingIndex(null)
    setQuestionMsg('Question updated.')
    setTimeout(() => setQuestionMsg(''), 2500)
  }

  const handleCancelEdit = () => {
    setQDraft(getEmptyQuestion())
    setEditingIndex(null)
    setQErrors({})
    setQTouched({})
  }

  const handleEditQuestion = (index) => {
    const q = JSON.parse(JSON.stringify(questions[index]))
    q.options = q.options.map(o => ({
      ...o,
      text: o.text || o.option_text || '',
      label: o.label || o.option_label || ''
    }))
    setQDraft(q)
    setEditingIndex(index)
    setQErrors({})
    setQTouched({})
    
    // Scroll smoothly to the question editor
    document.getElementById('question-builder-area')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleRemoveQuestion = (index) => {
    setQuestions(prev => prev.filter((_, i) => i !== index))
    if (editingIndex === index) {
        setEditingIndex(null)
        setQDraft(getEmptyQuestion())
    } else if (editingIndex > index) {
        setEditingIndex(editingIndex - 1)
    }
  }

  // ── Preview modal ────────────────────────────────────────
  const togglePreview = () => setShowPreview(p => !p)

  // ── Publish / Update ─────────────────────────────────────
  const handlePublish = async () => {
    if (!validateExam()) {
        // Scroll to top if there are exam errors
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
    }
    if (questions.length === 0) {
      setGlobalMsg('Add at least one question.')
      return
    }
    setPublishing(true)
    setGlobalMsg('')
    const payload = {
      exam_id: examId,
      teacher_id: teacherId,
      title: exam.title,
      description: exam.description,
      subject: exam.subject,
      exam_password: exam.exam_password,
      start_time: exam.start_time,
      end_time: exam.end_time,
      duration_minutes: parseInt(exam.duration_minutes, 10),
      passing_grade: parseFloat(exam.passing_grade),
      questions: questions.map((q, idx) => ({
        ...q,
        question_order: idx + 1,
        options: q.options.map(o => ({
          ...o,
          text: o.text || o.option_text || ''
        }))
      })),
    }
    
    const endpoint = isEditing ? `${BASE}/teacher/update_exam.php` : `${BASE}/teacher/create_exam.php`
    
    try {
      const res  = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        setGlobalMsg(isEditing ? 'Exam updated successfully!' : 'Exam published successfully!')
        setTimeout(() => navigate('/teacher/manage-exams'), 1500)
      } else {
        setGlobalMsg(data.message || 'Action failed.')
      }
    } catch {
      setGlobalMsg('Could not connect to server.')
    } finally {
      setPublishing(false)
    }
  }

  if (loadingExam) return (
    <div className="dashboard-app"><div className="es-loading"><div className="es-spinner" /> Loading exam data…</div></div>
  )

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar activePath={isEditing ? "" : "/teacher/create-exam"} navigate={navigate} />
        <div className="es-main">
          <header className="es-header">
            <span className="es-header-title">{isEditing ? 'Edit Exam' : 'Create Exam'}</span>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          {/* Width set to 1400px - The "Proper" professional desktop width */}
          <div className="es-content" style={{ maxWidth: 1400, width: '95%', margin: '0 auto', padding: '0 30px' }}>
            <div style={{ marginBottom: 24 }}>
              <h1 className="es-page-title">{isEditing ? 'Edit Exam' : 'New Exam'}</h1>
              <p className="es-page-sub">{isEditing ? 'Modify your exam details and structure.' : 'Define your exam details and build your question set below.'}</p>
            </div>

            {globalMsg && (
              <div style={{
                padding: '12px 16px', borderRadius: 10, fontSize: 14, fontWeight: 600, marginBottom: 24,
                background: globalMsg.includes('success') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                color: globalMsg.includes('success') ? '#10b981' : '#ef4444',
                border: `1px solid ${globalMsg.includes('success') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`
              }}>{globalMsg}</div>
            )}

            {/* ── Exam details card ────────────────────────── */}
            <div className="es-card" style={{ marginBottom: 32, borderRadius: 16, overflow: 'hidden' }}>
              <div className="es-card-header" style={{ padding: '16px 24px', background: 'var(--bg-hover)' }}>
                <span className="es-card-title" style={{ fontSize: 16 }}>Exam Details</span>
              </div>
              <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={LBL}>Exam Title *</label>
                  <input type="text" value={exam.title} onChange={e => handleExamField('title', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.title ? '#ef4444' : 'var(--border)' }} placeholder="e.g. Midterm Mathematics" />
                  {examErrors.title && <p style={ERR}>{examErrors.title}</p>}
                </div>
                <div>
                  <label style={LBL}>Subject *</label>
                  <input type="text" value={exam.subject} onChange={e => handleExamField('subject', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.subject ? '#ef4444' : 'var(--border)' }} placeholder="e.g. Algebra" />
                  {examErrors.subject && <p style={ERR}>{examErrors.subject}</p>}
                </div>
                <div>
                  <label style={LBL}>Exam Password *</label>
                  <input type="text" value={exam.exam_password} onChange={e => handleExamField('exam_password', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.exam_password ? '#ef4444' : 'var(--border)' }} placeholder="Required for students" />
                  {examErrors.exam_password && <p style={ERR}>{examErrors.exam_password}</p>}
                </div>
                <div>
                  <label style={LBL}>Start Time *</label>
                  <input type="datetime-local" value={exam.start_time} onChange={e => handleExamField('start_time', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.start_time ? '#ef4444' : 'var(--border)' }} />
                  {examErrors.start_time && <p style={ERR}>{examErrors.start_time}</p>}
                </div>
                <div>
                  <label style={LBL}>End Time *</label>
                  <input type="datetime-local" value={exam.end_time} onChange={e => handleExamField('end_time', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.end_time ? '#ef4444' : 'var(--border)' }} />
                  {examErrors.end_time && <p style={ERR}>{examErrors.end_time}</p>}
                </div>
                <div>
                  <label style={LBL}>Duration (minutes) *</label>
                  <input type="number" value={exam.duration_minutes} onChange={e => handleExamField('duration_minutes', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.duration_minutes ? '#ef4444' : 'var(--border)' }} />
                  {examErrors.duration_minutes && <p style={ERR}>{examErrors.duration_minutes}</p>}
                </div>
                <div>
                  <label style={LBL}>Passing Grade (%) *</label>
                  <input type="number" min={1} max={100} value={exam.passing_grade} onChange={e => handleExamField('passing_grade', e.target.value)}
                    style={{ ...INPUT_STYLE, borderColor: examErrors.passing_grade ? '#ef4444' : 'var(--border)' }} />
                  {examErrors.passing_grade && <p style={ERR}>{examErrors.passing_grade}</p>}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={LBL}>Description</label>
                  <textarea rows={3} value={exam.description} onChange={e => handleExamField('description', e.target.value)}
                    style={{ ...INPUT_STYLE, resize: 'vertical' }} placeholder="Provide brief instructions or details about the exam..." />
                </div>
              </div>
            </div>

            {/* ── Saved Questions List ───────────────────────── */}
            {questions.length > 0 && (
              <div className="es-card" style={{ marginBottom: 32, borderRadius: 16, overflow: 'hidden' }}>
                 <div className="es-card-header" style={{ padding: '16px 24px', background: 'var(--bg-hover)', display: 'flex', justifyContent: 'space-between' }}>
                  <span className="es-card-title" style={{ fontSize: 16 }}>Exam Structure ({questions.length} Questions)</span>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize:13, fontWeight: 600, color:'var(--text-sub)' }}>
                      {questions.reduce((s,q)=> s + (q.points||0), 0)} Total Pts
                    </span>
                    <button onClick={togglePreview} style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: 'var(--accent)', padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer' }}>
                      Preview Layout
                    </button>
                  </div>
                </div>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {questions.map((q, i) => (
                    <div key={i} style={{
                      display:'flex', justifyContent:'space-between', alignItems:'center',
                      padding:'16px', borderRadius:12, background:'var(--bg)',
                      border: editingIndex === i ? '2px solid var(--accent)' : '1px solid var(--border)',
                      boxShadow: editingIndex === i ? '0 4px 12px rgba(99, 102, 241, 0.15)' : 'var(--shadow-sm)', 
                      transition: 'all 0.2s'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', background: 'var(--accent-soft)', padding: '4px 8px', borderRadius: 6 }}>Q{i+1}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', background: 'var(--bg-hover)', padding: '4px 8px', borderRadius: 6 }}>{q.points} pts</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', background: 'var(--bg-hover)', padding: '4px 8px', borderRadius: 6, textTransform: 'capitalize' }}>{q.difficulty}</span>
                        </div>
                        <span style={{ fontSize:14, fontWeight: 500, color:'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 4 }}>
                          {q.question_text}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginLeft: 20 }}>
                        <button onClick={() => handleEditQuestion(i)}
                          style={{ background:'var(--bg-hover)', border:'1px solid var(--border)', color:'var(--text)', padding: '8px 16px', borderRadius: 8, cursor:'pointer', fontWeight:600, fontSize:13, transition: 'all 0.2s' }}>
                          Edit
                        </button>
                        <button onClick={() => handleRemoveQuestion(i)}
                          style={{ background:'rgba(239,68,68,0.1)', border:'none', color:'#ef4444', padding: '8px 16px', borderRadius: 8, cursor:'pointer', fontWeight:600, fontSize:13, transition: 'all 0.2s' }}>
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Question Builder Form ──────────────────────── */}
            <div id="question-builder-area" className="es-card" style={{ borderRadius: 16, overflow: 'hidden', border: editingIndex !== null ? '2px solid var(--accent)' : '1px solid var(--border)' }}>
              <div className="es-card-header" style={{ padding: '16px 24px', background: editingIndex !== null ? 'var(--accent-soft)' : 'var(--bg-hover)' }}>
                <span className="es-card-title" style={{ fontSize: 16, color: editingIndex !== null ? 'var(--accent)' : 'var(--text)' }}>
                  {editingIndex !== null ? `Editing Question ${editingIndex + 1}` : 'Add New Question'}
                </span>
              </div>
              <div style={{ padding:'24px' }}>
                <div style={{ marginBottom:20 }}>
                  <label style={LBL}>Question Text</label>
                  <textarea rows={5} value={qDraft.question_text}
                    onChange={e => setQDraft({...qDraft, question_text: e.target.value})}
                    style={{ ...INPUT_STYLE, resize: 'vertical', minHeight: 120, borderColor: qErrors.question_text ? '#ef4444' : 'var(--border)' }} placeholder="Type your question here..." />
                  {qErrors.question_text && <p style={ERR}>{qErrors.question_text}</p>}
                </div>

                <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:24 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize:13, fontWeight: 600, color:'var(--text-sub)' }}>Answer Options</span>
                    <span style={{ fontSize:12, color:'var(--text-muted)' }}>Click the checkmark to mark as correct</span>
                  </div>
                  
                  {qDraft.options.map((opt, i) => (
                    <div key={i} style={{ 
                      display:'flex', alignItems:'center', gap:12, padding: '10px 14px',
                      borderRadius: 12, border: opt.is_correct ? '2px solid #10b981' : '1px solid var(--border)',
                      background: opt.is_correct ? 'rgba(16,185,129,0.05)' : 'var(--bg)',
                      transition: 'all 0.2s ease'
                    }}>
                      <button type="button" onClick={() => handleCorrectAnswer(i)}
                        style={{
                          width: 32, height: 32, borderRadius: '50%',
                          border: opt.is_correct ? 'none' : '2px solid var(--border)',
                          background: opt.is_correct ? '#10b981' : 'var(--bg-hover)',
                          color: opt.is_correct ? '#fff' : 'var(--text-muted)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s'
                        }}>
                        {opt.is_correct ? <Icon.Success style={{ width: 18, height: 18 }} /> : <span style={{ fontSize: 13, fontWeight: 700 }}>{opt.label || opt.option_label}</span>}
                      </button>
                      <input type="text" value={opt.text || opt.option_text || ''} placeholder={`Option ${opt.label || opt.option_label}`}
                        onChange={e => handleOptionText(i, e.target.value)}
                        style={{ flex:1, padding:'8px 12px', border: 'none', background: 'transparent', outline: 'none', fontSize: 14, color: 'var(--text)', fontWeight: opt.is_correct ? 600 : 400 }} />
                      
                      {qDraft.options.length > 2 && (
                        <button onClick={() => removeOption(i)} title="Remove Option"
                          style={{ background:'var(--bg-hover)', border:'none', color:'#ef4444', width: 32, height: 32, borderRadius: 8, cursor:'pointer', fontSize:14, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}>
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
                        alignSelf:'flex-start', padding:'8px 16px', borderRadius:8,
                        border:'2px dashed var(--border)', background:'transparent',
                        color:'var(--text-sub)', fontSize:13, fontWeight:600,
                        cursor:'pointer', transition: 'all 0.2s', marginTop: 4
                      }}>
                      + Add Another Option
                    </button>
                  )}
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>
                  <div>
                    <label style={LBL}>Points</label>
                    <input type="number" min={1} value={qDraft.points}
                      onChange={e => setQDraft({...qDraft, points: parseInt(e.target.value)||1})}
                      style={INPUT_STYLE} />
                  </div>
                  <div>
                    <label style={LBL}>Difficulty</label>
                    <select value={qDraft.difficulty} onChange={e => setQDraft({...qDraft, difficulty: e.target.value})}
                      style={INPUT_STYLE}>
                      {DIFFICULTIES.map(d => <option key={d} value={d} style={{ textTransform: 'capitalize' }}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display:'flex', gap:12, alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                  <button
                    onClick={editingIndex !== null ? handleUpdateQuestion : handleSaveQuestion}
                    className="es-btn-start" style={{ padding:'12px 24px', fontSize:14, borderRadius: 10 }}>
                    {editingIndex !== null ? 'Save Changes' : '+ Add Question to Exam'}
                  </button>
                  {editingIndex !== null && (
                    <button onClick={handleCancelEdit} style={{ padding:'12px 24px', fontSize:14, borderRadius: 10, background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text)', cursor: 'pointer', fontWeight: 600 }}>
                      Cancel Edit
                    </button>
                  )}
                  {questionMsg && <span style={{ fontSize:14, fontWeight: 600, color:'#10b981', marginLeft: 'auto', background: 'rgba(16,185,129,0.1)', padding: '6px 12px', borderRadius: 8 }}>{questionMsg}</span>}
                </div>
              </div>
            </div>

            {/* ── Publish Actions ───────────────────────────── */}
            <div style={{ display:'flex', justifyContent:'flex-end', gap: 12, marginTop: 40, marginBottom: 60 }}>
              <button 
                onClick={togglePreview} 
                disabled={questions.length === 0}
                style={{ 
                  padding:'14px 24px', fontSize:15, borderRadius: 12, fontWeight: 600,
                  background: 'var(--bg-hover)', color: 'var(--text)', border: '1px solid var(--border)',
                  opacity: questions.length === 0 ? 0.6 : 1,
                  cursor: questions.length === 0 ? 'not-allowed' : 'pointer'
                }}>
                Preview Exam
              </button>
              <button
                onClick={handlePublish}
                disabled={publishing || questions.length === 0}
                className="es-btn-start"
                style={{ 
                  padding:'14px 40px', fontSize:15, borderRadius: 12,
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                  opacity: (publishing || questions.length === 0) ? 0.6 : 1,
                  cursor: (publishing || questions.length === 0) ? 'not-allowed' : 'pointer'
                }}>
                {publishing ? (isEditing ? 'Saving Updates...' : 'Publishing Exam...') : (isEditing ? 'Save & Update Exam' : 'Publish Complete Exam')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Preview Modal ─────────────────────────────────── */}
      {showPreview && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: 20
        }} onClick={togglePreview}>
          <div style={{
            background: 'var(--bg)', borderRadius: 20, padding: 0,
            maxHeight: '85vh', display: 'flex', flexDirection: 'column', width: 750, maxWidth: '100%',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', margin: 0 }}>{exam.title || 'Untitled Exam'}</h2>
                <p style={{ fontSize: 13, color: 'var(--text-sub)', margin: '4px 0 0 0' }}>Previewing {questions.length} Questions • {exam.duration_minutes} Minutes</p>
              </div>
              <button onClick={togglePreview} style={{ background: 'var(--bg-hover)', border: 'none', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)', fontSize: 16 }}>✕</button>
            </div>
            
            <div style={{ padding: '32px', overflowY: 'auto', flex: 1 }}>
              {questions.map((q, idx) => (
                <div key={idx} style={{ marginBottom: 32, paddingBottom: 24, borderBottom: idx !== questions.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>{idx+1}.</span>
                    <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', lineHeight: 1.5 }}>{q.question_text}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600, color: 'var(--text-sub)', background: 'var(--bg-hover)', padding: '4px 10px', borderRadius: 8, height: 'fit-content', whiteSpace: 'nowrap' }}>{q.points} pts</span>
                  </div>
                  <div style={{ display: 'grid', gap: 10, paddingLeft: 30 }}>
                    {q.options.map((opt, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '12px 16px', borderRadius: 10, fontSize: 14, 
                        background: opt.is_correct ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
                        border: opt.is_correct ? '1px solid rgba(16,185,129,0.3)' : '1px solid var(--border)',
                        color: opt.is_correct ? '#059669' : 'var(--text)',
                        fontWeight: opt.is_correct ? 600 : 400,
                      }}>
                        <span style={{
                          width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: opt.is_correct ? '#10b981' : 'var(--bg-hover)',
                          color: opt.is_correct ? 'white' : 'var(--text-muted)', fontSize: 12, fontWeight: 700,
                        }}>
                          {opt.label || opt.option_label}
                        </span>
                        {opt.text || opt.option_text}
                        {opt.is_correct && <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}><Icon.Success style={{ width: 16, height: 16 }} /> Correct</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: '20px 32px', borderTop: '1px solid var(--border)', background: 'var(--bg-card)', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="es-btn-start" onClick={togglePreview} style={{ padding: '10px 24px', borderRadius: 10 }}>Close Preview</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}