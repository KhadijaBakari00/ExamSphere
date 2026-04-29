import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'

const BASE = "http://localhost/ExamSphere/backend"

function Sidebar({ navigate }) {
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const NAV = [
    { label: 'Dashboard',    path: '/teacher/dashboard',    NavIcon: Icon.Dashboard },
    { label: 'Create Exam',  path: '/teacher/create-exam',  NavIcon: Icon.Create    },
    { label: 'Manage Exams', path: '/teacher/manage-exams', NavIcon: Icon.Manage    },
    { label: 'Question Bank',path: '/teacher/questions',    NavIcon: Icon.Questions },
    { label: 'Students',     path: '/teacher/students',     NavIcon: Icon.Students  },
    { label: 'Results',      path: '/teacher/results',      NavIcon: Icon.Results   },
    { label: 'Profile',      path: '/teacher/profile',      NavIcon: Icon.Profile   },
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
            className={`es-nav-item${window.location.pathname === item.path ? ' active' : ''}`}>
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

const DIFF_STYLE = {
  easy:   { color: '#10b981', bg: 'rgba(16,185,129,0.10)' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
  hard:   { color: '#ef4444', bg: 'rgba(239,68,68,0.10)'  },
}

// ── Question preview card ──────────────────────────────────────
function QuestionCard({ q, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const diff = DIFF_STYLE[q.difficulty] || DIFF_STYLE.medium
  const LABELS = ['A', 'B', 'C', 'D']

  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-soft)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden',
      boxShadow: 'var(--shadow-card)', transition: 'box-shadow .15s',
    }}>
      {/* Card header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px', borderBottom: expanded ? '1px solid var(--border)' : 'none',
        background: '#fafbfc', cursor: 'pointer',
      }} onClick={() => setExpanded(v => !v)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
          {/* Difficulty badge */}
          <span style={{
            ...diff, fontSize: 10, fontWeight: 700, padding: '2px 8px',
            borderRadius: 20, textTransform: 'capitalize', flexShrink: 0,
          }}>{q.difficulty}</span>

          {/* Question text preview */}
          <span style={{
            fontSize: 13.5, fontWeight: 600, color: 'var(--text)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {q.question_text}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 12 }}>
          {q.subject_tag && (
            <span style={{
              fontSize: 11, fontWeight: 600, color: 'var(--accent)',
              background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: 20,
            }}>{q.subject_tag}</span>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{q.points} pts</span>
          <span style={{
            fontSize: 12, color: 'var(--text-muted)', transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform .2s', display: 'inline-block',
          }}>▾</span>
        </div>
      </div>

      {/* Expanded: options + meta */}
      {expanded && (
        <div style={{ padding: '16px 18px 18px' }}>
          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {(q.options || []).map((opt, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px', borderRadius: 8,
                background: opt.is_correct ? 'rgba(16,185,129,0.06)' : 'var(--bg)',
                border: `1px solid ${opt.is_correct ? 'rgba(16,185,129,0.25)' : 'var(--border)'}`,
              }}>
                <span style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700,
                  background: opt.is_correct ? '#10b981' : 'var(--border)',
                  color: opt.is_correct ? 'white' : 'var(--text-muted)',
                }}>
                  {opt.is_correct ? '✓' : LABELS[i]}
                </span>
                <span style={{
                  fontSize: 13, color: opt.is_correct ? '#10b981' : 'var(--text-sub)',
                  fontWeight: opt.is_correct ? 600 : 400,
                }}>
                  {opt.option_text || opt.text}
                </span>
              </div>
            ))}
          </div>

          {/* Meta row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              {q.topic_tag && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Topic: <b style={{ color: 'var(--text-sub)' }}>{q.topic_tag}</b>
                </span>
              )}
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Est: <b style={{ color: 'var(--text-sub)' }}>{q.expected_time_mins} min</b>
              </span>
              {q.exam_title && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Exam: <b style={{ color: 'var(--text-sub)' }}>{q.exam_title}</b>
                </span>
              )}
            </div>
            <button onClick={() => onDelete(q)}
              style={{
                fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 6,
                border: 'none', cursor: 'pointer', background: 'rgba(239,68,68,0.08)',
                color: '#ef4444', fontFamily: "'DM Sans',sans-serif",
              }}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────
export default function QuestionBank() {
  const navigate  = useNavigate()
  const teacherId = localStorage.getItem('user_id')
  const firstName = localStorage.getItem('first_name') || 'Teacher'

  const [questions,   setQuestions]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [diffFilter,  setDiffFilter]  = useState('all')
  const [subFilter,   setSubFilter]   = useState('all')
  const [message,     setMessage]     = useState('')

  useEffect(() => {
    fetch(`${BASE}/get_question_bank.php?teacher_id=${teacherId}`)
      .then(r => r.json())
      .then(d => setQuestions(Array.isArray(d) ? d : []))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (q) => {
    if (!window.confirm(`Delete this question? This cannot be undone.`)) return
    try {
      const res  = await fetch(`${BASE}/delete_question.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_id: q.question_id, teacher_id: teacherId }),
      })
      const data = await res.json()
      if (data.success) {
        setQuestions(prev => prev.filter(x => x.question_id !== q.question_id))
        setMessage('Question deleted.')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('Could not delete: ' + data.message)
      }
    } catch { setMessage('Could not connect to server.') }
  }

  // Build subject list for filter
  const subjects = ['all', ...new Set(questions.map(q => q.subject_tag).filter(Boolean))]

  const filtered = questions.filter(q => {
    const matchSearch = q.question_text.toLowerCase().includes(search.toLowerCase()) ||
      (q.subject_tag || '').toLowerCase().includes(search.toLowerCase()) ||
      (q.topic_tag   || '').toLowerCase().includes(search.toLowerCase())
    const matchDiff    = diffFilter === 'all' || q.difficulty === diffFilter
    const matchSubject = subFilter  === 'all' || q.subject_tag === subFilter
    return matchSearch && matchDiff && matchSubject
  })

  // Stats
  const byDiff = { easy: 0, medium: 0, hard: 0 }
  questions.forEach(q => { if (byDiff[q.difficulty] !== undefined) byDiff[q.difficulty]++ })

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">

          <header className="es-header">
            <span className="es-header-title">Question Bank</span>
            <div className="es-search">
              <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
              <input type="text" placeholder="Search questions..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="es-avatar">{firstName[0]}</div>
          </header>

          <div className="es-content">

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h1 className="es-page-title">Question Bank</h1>
                <p className="es-page-sub">All questions across your exams. Click a question to expand it.</p>
              </div>
              <button className="es-btn-start" onClick={() => navigate('/teacher/create-exam')}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', fontSize: 13 }}>
                + New Exam
              </button>
            </div>

            {/* Stats row */}
            <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {[
                { label: 'Total Questions', value: questions.length, cls: 'blue'   },
                { label: 'Easy',            value: byDiff.easy,      cls: 'green'  },
                { label: 'Medium',          value: byDiff.medium,    cls: 'amber'  },
                { label: 'Hard',            value: byDiff.hard,      cls: 'purple' },
              ].map(c => (
                <div key={c.label} className="es-stat-card" style={{ padding: '14px 18px' }}>
                  <div className={`es-stat-icon ${c.cls}`}><Icon.Questions /></div>
                  <div>
                    <div className="es-stat-label">{c.label}</div>
                    <div className="es-stat-value" style={{ fontSize: 22 }}>{loading ? '—' : c.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {message && (
              <div style={{
                padding: '10px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                background: 'rgba(239,68,68,0.08)', color: '#ef4444',
              }}>{message}</div>
            )}

            {/* Filters */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {/* Difficulty */}
              {['all', 'easy', 'medium', 'hard'].map(d => (
                <button key={d} onClick={() => setDiffFilter(d)}
                  style={{
                    padding: '5px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                    border: diffFilter === d
                      ? `1px solid ${d === 'all' ? 'var(--accent)' : DIFF_STYLE[d]?.color || 'var(--accent)'}`
                      : '1px solid var(--border)',
                    background: diffFilter === d
                      ? d === 'all' ? 'var(--accent-soft)' : (DIFF_STYLE[d]?.bg || 'var(--accent-soft)')
                      : 'var(--bg-card)',
                    color: diffFilter === d
                      ? d === 'all' ? 'var(--accent)' : (DIFF_STYLE[d]?.color || 'var(--accent)')
                      : 'var(--text-muted)',
                    cursor: 'pointer', textTransform: 'capitalize',
                    fontFamily: "'DM Sans',sans-serif",
                  }}>
                  {d === 'all' ? 'All Difficulties' : d}
                </button>
              ))}

              {/* Subject divider */}
              {subjects.length > 1 && (
                <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
              )}

              {/* Subject filters */}
              {subjects.map(s => (
                <button key={s} onClick={() => setSubFilter(s)}
                  style={{
                    padding: '5px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                    border: subFilter === s ? '1px solid var(--accent)' : '1px solid var(--border)',
                    background: subFilter === s ? 'var(--accent-soft)' : 'var(--bg-card)',
                    color: subFilter === s ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer', fontFamily: "'DM Sans',sans-serif",
                  }}>
                  {s === 'all' ? 'All Subjects' : s}
                </button>
              ))}
            </div>

            {/* Question list */}
            {loading ? (
              <div className="es-loading"><div className="es-spinner" /> Loading questions</div>
            ) : filtered.length === 0 ? (
              <div className="es-card">
                <div className="es-empty">
                  {questions.length === 0
                    ? 'No questions yet. Create your first exam to add questions.'
                    : 'No questions match your filters.'}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filtered.map(q => (
                  <QuestionCard key={q.question_id} q={q} onDelete={handleDelete} />
                ))}
              </div>
            )}

            <div style={{ height: 20 }} />
          </div>
        </div>
      </div>
    </div>
  )
}