import { useState } from 'react'
import '../Dashboard.css'

const BASE = 'http://localhost/ExamSphere/backend'

export default function AdminSettings() {
  const adminId = localStorage.getItem('user_id')
  const firstName = localStorage.getItem('first_name') || 'Admin'
  const adminEmail = localStorage.getItem('email') || 'admin@ciu.edu.tr'

  // ── Tab state ────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('Profile')

  // ── Profile state (read‑only from localStorage) ──────────────
  const [profile] = useState({
    institution: 'Cyprus International University',
    role: 'Super Admin',
  })

  // ── Password change state (functional) ───────────────────────
  const [pw, setPw] = useState({ current: '', newPw: '', confirm: '' })
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const handleChangePassword = async () => {
    const e = {}
    if (!pw.current) e.current = 'Required'
    if (!pw.newPw || pw.newPw.length < 6) e.newPw = 'Min 6 characters'
    if (pw.newPw !== pw.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`${BASE}/admin/change_password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: parseInt(adminId),
          current_password: pw.current,
          new_password: pw.newPw,
          confirm_password: pw.confirm,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setMessage('Password updated successfully.')
        setPw({ current: '', newPw: '', confirm: '' })
        setErrors({})
      } else {
        setMessage(data.message || 'Failed')
      }
    } catch {
      setMessage('Could not connect to server.')
    }
    setSaving(false)
  }

  const tabs = ['Profile', 'Security']

  return (
    <div className="es-content">
      <div>
        <h1 className="es-page-title">Admin Settings</h1>
        <p className="es-page-sub">Manage your profile and account security.</p>
      </div>

      {message && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            fontSize: 13,
            background: message.includes('success')
              ? 'rgba(16,185,129,0.08)'
              : 'rgba(239,68,68,0.08)',
            color: message.includes('success') ? '#10b981' : '#ef4444',
            fontWeight: 600,
          }}
        >
          {message}
        </div>
      )}

      <div className="es-card">
        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            padding: 16,
            borderBottom: '1px solid var(--border)',
            flexWrap: 'wrap',
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: activeTab === tab ? 'var(--accent)' : 'var(--bg-hover)',
                color: activeTab === tab ? '#fff' : 'var(--text-sub)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div style={{ padding: 24 }}>
          {/* ── Profile Tab ──────────────────────────────────────── */}
          {activeTab === 'Profile' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    fontWeight: 700,
                    fontFamily: "'Outfit', sans-serif",
                  }}
                >
                  {firstName[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', fontFamily: "'Outfit', sans-serif" }}>
                    {firstName}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    {profile.role}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 500 }}>
                <InfoRow label="Email" value={adminEmail} />
                <InfoRow label="Institution" value={profile.institution} />
                <InfoRow label="Role" value={profile.role} />
              </div>
            </div>
          )}

          {/* ── Security Tab ───────────────────────────────────── */}
          {activeTab === 'Security' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-main)', marginBottom: 6 }}>
                Change Password
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
                Update your administrator account password.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 400 }}>
                {[
                  { key: 'current', label: 'Current Password', placeholder: 'Enter current password' },
                  { key: 'newPw', label: 'New Password', placeholder: 'Min 6 characters' },
                  { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--text-sub)',
                        display: 'block',
                        marginBottom: 5,
                      }}
                    >
                      {label}
                    </label>
                    <input
                      type="password"
                      placeholder={placeholder}
                      value={pw[key]}
                      onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `1px solid ${errors[key] ? '#ef4444' : 'var(--border)'}`,
                        background: 'var(--bg)',
                        color: 'var(--text)',
                        fontSize: 14,
                      }}
                    />
                    {errors[key] && (
                      <p style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{errors[key]}</p>
                    )}
                  </div>
                ))}

                <button
                  className="es-btn-start"
                  onClick={handleChangePassword}
                  disabled={saving}
                  style={{ alignSelf: 'flex-start', padding: '10px 24px', fontSize: 14 }}
                >
                  {saving ? 'Saving…' : 'Update Password'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600 }}>{value}</span>
    </div>
  )
}
