import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { Icon } from './Icons'
import UserAvatar from './UserAvatar'
import ProfilePictureUpload from './ProfilePictureUpload'
import { setProfilePictureUrl, clearSessionPreservingOnboarding } from './profileUtils'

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
          <UserAvatar name={firstName} />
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

const LBL = {
  fontSize: 12, fontWeight: 600, color: 'var(--text-sub)',
  display: 'block', marginBottom: 5,
}

export default function Profile() {
  const navigate    = useNavigate()
  const teacherId   = localStorage.getItem('user_id')
  const firstName   = localStorage.getItem('first_name') || 'Teacher'

  const [profile,   setProfile]   = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [editing,   setEditing]   = useState(false)
  const [form,      setForm]      = useState({ first_name: '', last_name: '' })
  const [pwForm,    setPwForm]    = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [saving,    setSaving]    = useState(false)
  const [pwSaving,  setPwSaving]  = useState(false)
  const [message,   setMessage]   = useState('')
  const [pwMessage, setPwMessage] = useState('')
  const [errors,    setErrors]    = useState({})
  const [pwErrors,  setPwErrors]  = useState({})
  const [stats,     setStats]     = useState({ total_exams: 0, total_students: 0, total_questions: 0 })

  useEffect(() => {
    fetch(`${BASE}/teacher/get_teacher_profile.php?teacher_id=${teacherId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setProfile(d.teacher)
          setForm({ first_name: d.teacher.first_name, last_name: d.teacher.last_name })
          if (d.stats) setStats(d.stats)
          if (d.teacher?.profile_picture_url) {
            setProfilePictureUrl(d.teacher.profile_picture_url)
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [teacherId])

  const validateProfile = () => {
    const e = {}
    if (!form.first_name?.trim()) e.first_name = 'Required'
    if (!form.last_name?.trim())  e.last_name  = 'Required'
    return e
  }

  const validatePassword = () => {
    const e = {}
    if (!pwForm.current_password) e.current_password = 'Required'
    if (!pwForm.new_password || pwForm.new_password.length < 6) e.new_password = 'Min 6 characters'
    if (pwForm.new_password !== pwForm.confirm_password) e.confirm_password = 'Passwords do not match'
    return e
  }

  const handleSaveProfile = async () => {
    const e = validateProfile()
    setErrors(e)
    if (Object.keys(e).length > 0) return
    setSaving(true)
    setMessage('')
    try {
      const res  = await fetch(`${BASE}/teacher/update_teacher_profile.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher_id: teacherId, ...form }),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('first_name', form.first_name)
        setProfile(p => ({ ...p, ...form }))
        setEditing(false)
        setMessage('Profile updated successfully.')
        setTimeout(() => setMessage(''), 4000)
      } else {
        setMessage(data.message || 'Could not update profile.')
      }
    } catch { setMessage('Could not connect to server.') }
    setSaving(false)
  }

  const handleChangePassword = async () => {
    const e = validatePassword()
    setPwErrors(e)
    if (Object.keys(e).length > 0) return
    setPwSaving(true)
    setPwMessage('')
    try {
      const res  = await fetch(`${BASE}/teacher/change_password.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher_id: teacherId, ...pwForm }),
      })
      const data = await res.json()
      if (data.success) {
        setPwMessage('Password changed successfully.')
        setPwForm({ current_password: '', new_password: '', confirm_password: '' })
        setPwErrors({})
        setTimeout(() => setPwMessage(''), 4000)
      } else {
        setPwMessage(data.message || 'Could not change password.')
      }
    } catch { setPwMessage('Could not connect to server.') }
    setPwSaving(false)
  }

  const initials = profile
    ? `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase()
    : firstName[0]

  if (loading) return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">
          <div className="es-loading" style={{ height: '100vh' }}>
            <div className="es-spinner" /> Loading profile
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="dashboard-app">
      <div className="es-layout">
        <Sidebar navigate={navigate} />
        <div className="es-main">

          <header className="es-header">
            <span className="es-header-title">Profile</span>
            <UserAvatar name={firstName} className="es-avatar" />
          </header>

          <div className="es-content">

            <div>
              <h1 className="es-page-title">My Profile</h1>
              <p className="es-page-sub">Manage your account information and password.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, alignItems: 'start' }}>

              {/* ── Left: Avatar + stats ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Avatar card */}
                <div className="es-card" style={{ padding: '28px 24px', textAlign: 'center' }}>
                  <ProfilePictureUpload
                    role="teacher"
                    userId={teacherId}
                    currentUrl={profile?.profile_picture_url || ''}
                    initials={initials}
                    size={72}
                  />
                  <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                    {profile?.first_name} {profile?.last_name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Teacher</div>
                  <div style={{
                    marginTop: 12, fontSize: 12, color: 'var(--text-sub)',
                    background: 'var(--bg)', borderRadius: 8, padding: '6px 12px',
                    wordBreak: 'break-all',
                  }}>
                    {profile?.email}
                  </div>
                </div>

                {/* Activity stats */}
                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Activity</span>
                  </div>
                  <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[
                      { label: 'Total Exams',     value: stats.total_exams,     cls: 'blue'   },
                      { label: 'Total Students',  value: stats.total_students,  cls: 'green'  },
                      { label: 'Total Questions', value: stats.total_questions, cls: 'purple' },
                    ].map(s => (
                      <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: 'var(--text-sub)' }}>{s.label}</span>
                        <span style={{
                          fontFamily: "'Outfit',sans-serif", fontSize: 18, fontWeight: 700,
                          color: `var(--${s.cls === 'blue' ? 'accent' : s.cls})`,
                        }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Joined */}
                {profile?.created_at && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                    Member since {new Date(profile.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </div>
                )}
              </div>

              {/* ── Right: Edit forms ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Profile info card */}
                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Personal Information</span>
                    {!editing && (
                      <button onClick={() => setEditing(true)}
                        style={{
                          fontSize: 12.5, fontWeight: 600, padding: '4px 14px',
                          borderRadius: 6, border: '1px solid var(--border)',
                          background: 'var(--bg-card)', color: 'var(--text-sub)',
                          cursor: 'pointer', fontFamily: "'DM Sans',sans-serif",
                        }}>
                        Edit
                      </button>
                    )}
                  </div>

                  <div style={{ padding: '20px 20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {message && (
                      <div style={{
                        padding: '10px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                        background: message.includes('success') ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                        color: message.includes('success') ? '#10b981' : '#ef4444',
                      }}>{message}</div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      {[
                        { key: 'first_name', label: 'First Name' },
                        { key: 'last_name',  label: 'Last Name'  },
                      ].map(f => (
                        <div key={f.key}>
                          <label style={LBL}>{f.label}</label>
                          {editing ? (
                            <>
                              <input type="text" value={form[f.key] || ''}
                                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                style={{
                                  width: '100%', padding: '8px 12px', borderRadius: 8,
                                  border: `1px solid ${errors[f.key] ? '#fca5a5' : 'var(--border)'}`,
                                  background: 'var(--bg)', color: 'var(--text)',
                                  fontSize: 13.5, fontFamily: "'DM Sans', sans-serif",
                                }}
                              />
                              {errors[f.key] && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 3 }}>{errors[f.key]}</p>}
                            </>
                          ) : (
                            <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500, padding: '9px 0' }}>
                              {profile?.[f.key] || '—'}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div>
                      <label style={LBL}>Email Address</label>
                      <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500, padding: '9px 0' }}>
                        {profile?.email || '—'}
                      </div>
                    </div>

                    {editing && (
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={handleSaveProfile} disabled={saving}
                          style={{
                            padding: '10px 24px', borderRadius: 8, border: 'none',
                            background: 'var(--accent)', color: 'white',
                            fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
                            fontFamily: "'DM Sans',sans-serif",
                            opacity: saving ? 0.6 : 1,
                          }}>
                          {saving ? 'Saving…' : 'Save Changes'}
                        </button>
                        <button onClick={() => { setEditing(false); setErrors({}); setForm({ first_name: profile?.first_name, last_name: profile?.last_name }) }}
                          style={{
                            padding: '10px 18px', borderRadius: 8,
                            border: '1px solid var(--border)', background: 'var(--bg-card)',
                            color: 'var(--text-sub)', fontSize: 13.5, fontWeight: 600,
                            cursor: 'pointer', fontFamily: "'DM Sans',sans-serif",
                          }}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Change password card */}
                <div className="es-card">
                  <div className="es-card-header">
                    <span className="es-card-title">Change Password</span>
                  </div>
                  <div style={{ padding: '20px 20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {pwMessage && (
                      <div style={{
                        padding: '10px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                        background: pwMessage.includes('success') ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                        color: pwMessage.includes('success') ? '#10b981' : '#ef4444',
                      }}>{pwMessage}</div>
                    )}

                    {[
                      { key: 'current_password', label: 'Current Password', placeholder: 'Enter current password' },
                      { key: 'new_password',     label: 'New Password',     placeholder: 'Min 6 characters'       },
                      { key: 'confirm_password', label: 'Confirm Password', placeholder: 'Repeat new password'    },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={LBL}>{f.label}</label>
                        <input type="password" placeholder={f.placeholder}
                          value={pwForm[f.key]}
                          onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                          style={{
                            width: '100%', padding: '8px 12px', borderRadius: 8,
                            border: `1px solid ${pwErrors[f.key] ? '#fca5a5' : 'var(--border)'}`,
                            background: 'var(--bg)', color: 'var(--text)',
                            fontSize: 13.5, fontFamily: "'DM Sans', sans-serif",
                          }}
                        />
                        {pwErrors[f.key] && <p style={{ color: '#ef4444', fontSize: 11, marginTop: 3 }}>{pwErrors[f.key]}</p>}
                      </div>
                    ))}

                    <button onClick={handleChangePassword} disabled={pwSaving}
                      style={{
                        alignSelf: 'flex-start', padding: '10px 24px', borderRadius: 8,
                        border: 'none', background: 'var(--accent)', color: 'white',
                        fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
                        fontFamily: "'DM Sans',sans-serif",
                        opacity: pwSaving ? 0.6 : 1,
                      }}>
                      {pwSaving ? 'Changing…' : 'Change Password'}
                    </button>
                  </div>
                </div>

              </div>
            </div>

            <div style={{ height: 20 }} />
          </div>
        </div>
      </div>
    </div>
  )
}
