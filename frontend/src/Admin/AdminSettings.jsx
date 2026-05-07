import { useState } from 'react'
import { Icon } from '../Icons'

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('Profile')
  const [message, setMessage] = useState('')

  const [profile, setProfile] = useState({
    schoolName: 'ExamSphere',
    adminName: localStorage.getItem('first_name') || 'Admin',
    adminEmail: localStorage.getItem('email') || 'admin@ciu.edu.tr',
    institution: 'Cyprus International University',
  })

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [examSettings, setExamSettings] = useState({
    passMark: 50,
    autoGrade: true,
    showResultsImmediately: false,
    allowRetakes: false,
    defaultDuration: 60,
  })

  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    emailNotifications: true,
    studentRegistration: true,
    teacherApprovalRequired: true,
  })

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  const handleProfileSave = () => {
    localStorage.setItem('first_name', profile.adminName)
    localStorage.setItem('email', profile.adminEmail)
    showMessage('Profile settings saved successfully.')
  }

  const handleSecuritySave = () => {
    if (!security.currentPassword || !security.newPassword || !security.confirmPassword) {
      showMessage('Please fill all password fields.')
      return
    }

    if (security.newPassword.length < 8) {
      showMessage('New password must be at least 8 characters.')
      return
    }

    if (security.newPassword !== security.confirmPassword) {
      showMessage('New password and confirm password do not match.')
      return
    }

    showMessage('Password settings ready. Backend connection needed to save permanently.')

    setSecurity({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const tabs = ['Profile', 'Exam Rules', 'System', 'Security']

  return (
    <div className="es-content">
      <div>
        <h1 className="es-page-title">Admin Settings</h1>
        <p className="es-page-sub">
          Manage platform preferences, exam rules, security, and system controls.
        </p>
      </div>

      {message && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            fontSize: 13,
            background: 'rgba(99,102,241,0.10)',
            color: 'var(--accent)',
            fontWeight: 600,
          }}
        >
          {message}
        </div>
      )}

      <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="es-stat-card">
          <div className="es-stat-icon blue">
            <Icon.Settings />
          </div>
          <div>
            <div className="es-stat-label">Platform</div>
            <div className="es-stat-value">Live</div>
            <div className="es-stat-note">System is active</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon green">
            <Icon.Exam />
          </div>
          <div>
            <div className="es-stat-label">Pass Mark</div>
            <div className="es-stat-value">
              {examSettings.passMark}
              <span>%</span>
            </div>
            <div className="es-stat-note">Default grading rule</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon purple">
            <Icon.Students />
          </div>
          <div>
            <div className="es-stat-label">Registration</div>
            <div className="es-stat-value">
              {systemSettings.studentRegistration ? 'On' : 'Off'}
            </div>
            <div className="es-stat-note">Student sign-up access</div>
          </div>
        </div>

        <div className="es-stat-card">
          <div className="es-stat-icon amber">
            <Icon.Dashboard />
          </div>
          <div>
            <div className="es-stat-label">Maintenance</div>
            <div className="es-stat-value">
              {systemSettings.maintenanceMode ? 'On' : 'Off'}
            </div>
            <div className="es-stat-note">Admin control mode</div>
          </div>
        </div>
      </div>

      <div className="es-card">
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
          {activeTab === 'Profile' && (
            <div>
              <h2 style={sectionTitle}>Profile Settings</h2>
              <p style={sectionSub}>
                Update the basic admin and institution details shown across the dashboard.
              </p>

              <div style={formGrid}>
                <div>
                  <label className="es-field-label">Platform Name</label>
                  <input
                    type="text"
                    value={profile.schoolName}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, schoolName: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Institution</label>
                  <input
                    type="text"
                    value={profile.institution}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, institution: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Admin Name</label>
                  <input
                    type="text"
                    value={profile.adminName}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, adminName: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Admin Email</label>
                  <input
                    type="email"
                    value={profile.adminEmail}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, adminEmail: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <button className="es-btn-start" onClick={handleProfileSave} style={saveButton}>
                Save Profile Settings
              </button>
            </div>
          )}

          {activeTab === 'Exam Rules' && (
            <div>
              <h2 style={sectionTitle}>Exam Rules</h2>
              <p style={sectionSub}>
                Control default grading, timing, retakes, and result visibility.
              </p>

              <div style={formGrid}>
                <div>
                  <label className="es-field-label">Default Pass Mark (%)</label>
                  <input
                    type="number"
                    value={examSettings.passMark}
                    onChange={(e) =>
                      setExamSettings((s) => ({ ...s, passMark: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Default Exam Duration</label>
                  <input
                    type="number"
                    value={examSettings.defaultDuration}
                    onChange={(e) =>
                      setExamSettings((s) => ({
                        ...s,
                        defaultDuration: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={switchList}>
                <SettingSwitch
                  title="Automatic Grading"
                  description="Automatically calculate scores after submission."
                  checked={examSettings.autoGrade}
                  onChange={() =>
                    setExamSettings((s) => ({ ...s, autoGrade: !s.autoGrade }))
                  }
                />

                <SettingSwitch
                  title="Show Results Immediately"
                  description="Allow students to see results immediately after submitting."
                  checked={examSettings.showResultsImmediately}
                  onChange={() =>
                    setExamSettings((s) => ({
                      ...s,
                      showResultsImmediately: !s.showResultsImmediately,
                    }))
                  }
                />

                <SettingSwitch
                  title="Allow Retakes"
                  description="Permit students to retake exams when enabled."
                  checked={examSettings.allowRetakes}
                  onChange={() =>
                    setExamSettings((s) => ({
                      ...s,
                      allowRetakes: !s.allowRetakes,
                    }))
                  }
                />
              </div>

              <button
                className="es-btn-start"
                onClick={() => showMessage('Exam rules saved locally.')}
                style={saveButton}
              >
                Save Exam Rules
              </button>
            </div>
          )}

          {activeTab === 'System' && (
            <div>
              <h2 style={sectionTitle}>System Settings</h2>
              <p style={sectionSub}>
                Manage platform access, notifications, and administrative controls.
              </p>

              <div style={switchList}>
                <SettingSwitch
                  title="Maintenance Mode"
                  description="Temporarily restrict platform access while updates are being made."
                  checked={systemSettings.maintenanceMode}
                  onChange={() =>
                    setSystemSettings((s) => ({
                      ...s,
                      maintenanceMode: !s.maintenanceMode,
                    }))
                  }
                />

                <SettingSwitch
                  title="Email Notifications"
                  description="Send email notifications for account, exam, and result updates."
                  checked={systemSettings.emailNotifications}
                  onChange={() =>
                    setSystemSettings((s) => ({
                      ...s,
                      emailNotifications: !s.emailNotifications,
                    }))
                  }
                />

                <SettingSwitch
                  title="Student Registration"
                  description="Allow students to create accounts from the sign-up page."
                  checked={systemSettings.studentRegistration}
                  onChange={() =>
                    setSystemSettings((s) => ({
                      ...s,
                      studentRegistration: !s.studentRegistration,
                    }))
                  }
                />

                <SettingSwitch
                  title="Teacher Approval Required"
                  description="Require admin approval before teacher accounts become active."
                  checked={systemSettings.teacherApprovalRequired}
                  onChange={() =>
                    setSystemSettings((s) => ({
                      ...s,
                      teacherApprovalRequired: !s.teacherApprovalRequired,
                    }))
                  }
                />
              </div>

              <button
                className="es-btn-start"
                onClick={() => showMessage('System settings saved locally.')}
                style={saveButton}
              >
                Save System Settings
              </button>
            </div>
          )}

          {activeTab === 'Security' && (
            <div>
              <h2 style={sectionTitle}>Security Settings</h2>
              <p style={sectionSub}>
                Change the admin password and prepare account security controls.
              </p>

              <div style={formGrid}>
                <div>
                  <label className="es-field-label">Current Password</label>
                  <input
                    type="password"
                    value={security.currentPassword}
                    onChange={(e) =>
                      setSecurity((s) => ({
                        ...s,
                        currentPassword: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">New Password</label>
                  <input
                    type="password"
                    value={security.newPassword}
                    onChange={(e) =>
                      setSecurity((s) => ({
                        ...s,
                        newPassword: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label className="es-field-label">Confirm New Password</label>
                  <input
                    type="password"
                    value={security.confirmPassword}
                    onChange={(e) =>
                      setSecurity((s) => ({
                        ...s,
                        confirmPassword: e.target.value,
                      }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <button className="es-btn-start" onClick={handleSecuritySave} style={saveButton}>
                Update Password
              </button>

              <div
                style={{
                  marginTop: 20,
                  padding: 16,
                  borderRadius: 12,
                  background: 'rgba(245,158,11,0.10)',
                  color: '#92400e',
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                Password update needs a backend file like{' '}
                <strong>backend/admin/change_password.php</strong> before it can permanently
                change the password in the database.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function SettingSwitch({ title, description, checked, onChange }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 20,
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        border: '1px solid var(--border)',
        background: 'var(--bg-hover)',
      }}
    >
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-main)' }}>
          {title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
          {description}
        </div>
      </div>

      <button
        onClick={onChange}
        style={{
          width: 46,
          height: 24,
          borderRadius: 999,
          border: 'none',
          background: checked ? 'var(--accent)' : '#cbd5e1',
          position: 'relative',
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'background .2s',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 3,
            left: checked ? 24 : 4,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: '#fff',
            transition: 'left .2s',
          }}
        />
      </button>
    </div>
  )
}

const sectionTitle = {
  fontSize: 18,
  fontWeight: 800,
  color: 'var(--text-main)',
  marginBottom: 6,
}

const sectionSub = {
  fontSize: 13,
  color: 'var(--text-muted)',
  marginBottom: 22,
}

const formGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 16,
  marginBottom: 20,
}

const switchList = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  marginBottom: 20,
}

const inputStyle = {
  marginTop: 4,
  width: '100%',
  padding: '9px 12px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-hover)',
  color: 'var(--text-main)',
  fontSize: 13,
}

const saveButton = {
  padding: '10px 18px',
  fontSize: 14,
}