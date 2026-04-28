import { Icon } from '../Icons'

function AdminDashboard() {
  const stats = [
    { title: "Total Students", value: 0, note: "+0 this week" },
    { title: "Total Teachers", value: 0, note: "0 pending approval" },
    { title: "Total Exams", value: 0, note: "0 active exams" },
    { title: "Total Subjects", value: 0, note: "Across all classes" },
  ]

  const users = [
    { name: "Name", role: "Student", joined: "15 Apr 2026", status: "New" },
    { name: "Name", role: "Student", joined: "14 Apr 2026", status: "New" },
    { name: "Name", role: "Teacher", joined: "01 Mar 2026", status: "Active" },
    { name: "Name", role: "Student", joined: "10 Apr 2026", status: "Pending" },
  ]

  const exams = [
    { title: " ", subject: "  ", date: "  ", status: "Active" },
    { title: "  ", subject: "  ", date: "  ", status: "Scheduled" },
    { title: "  ", subject: "  ", date: "25 Apr 2026", status: "Draft" },
  ]

  const logs = [
    "Teacher created......",
    "Student Ayse __________",
    "New teacher account approved",
    "System backup completed successfully",
  ]

  const getStatusColor = (status) => {
    if (status === "Active") return "green"
    if (status === "Pending") return "amber"
    if (status === "Scheduled") return "purple"
    if (status === "Draft") return "gray"
    return "blue"
  }

  const getStatIcon = (title) => {
    if (title.includes("Students")) return Icon.Students
    if (title.includes("Teachers")) return Icon.Students
    if (title.includes("Exams")) return Icon.Exam
    return Icon.Dashboard
  }

  return (
    <div className="es-main">
      <div className="es-content">
        <div>
          <h1 className="es-page-title">Admin Dashboard</h1>
          <p className="es-page-sub">Overview of users, exams, results, and system activity.</p>
        </div>

        <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          {stats.map((item, idx) => {
            const StatIcon = getStatIcon(item.title)
            const iconColor = idx === 0 ? 'blue' : idx === 1 ? 'green' : idx === 2 ? 'purple' : 'amber'
            return (
              <div key={idx} className="es-stat-card">
                <div className={`es-stat-icon ${iconColor}`}>
                  <StatIcon />
                </div>
                <div>
                  <div className="es-stat-label">{item.title}</div>
                  <div className="es-stat-value">{item.value}</div>
                  <div className="es-stat-note">{item.note}</div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="es-stats" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          <div className="es-stat-card">
            <div className="es-stat-icon blue"><Icon.Upcoming /></div>
            <div>
              <div className="es-stat-label">Today's Submissions</div>
              <div className="es-stat-value">0</div>
              <div className="es-stat-note" style={{ color: 'var(--green)' }}>18% higher than yesterday</div>
            </div>
          </div>
          <div className="es-stat-card">
            <div className="es-stat-icon purple"><Icon.Score /></div>
            <div>
              <div className="es-stat-label">Average Score</div>
              <div className="es-stat-value">0<span>%</span></div>
            </div>
          </div>
          <div className="es-stat-card">
            <div className="es-stat-icon red" style={{ background: 'rgba(239,68,68,0.10)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.8">
                <path d="M12 8v4M12 16h.01M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
              </svg>
            </div>
            <div>
              <div className="es-stat-label">Security Alerts</div>
              <div className="es-stat-value" style={{ color: '#ef4444' }}>2</div>
              <div className="es-stat-note" style={{ color: '#ef4444' }}>Unusual login attempts detected</div>
            </div>
          </div>
        </div>

        <div className="es-grid" style={{ gridTemplateColumns: '1fr 290px' }}>
          <div className="es-card">
            <div className="es-card-header">
              <span className="es-card-title">Recent Users</span>
              <button className="es-view-all">View all</button>
            </div>
            <table className="es-table">
              <thead>
                <tr><th>Name</th><th>Role</th><th>Joined</th><th>Status</th></tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={idx}>
                    <td className="es-exam-name">{user.name}</td>
                    <td>{user.role}</td>
                    <td className="es-date">{user.joined}</td>
                    <td>
                      <span className={`es-status ${getStatusColor(user.status)}`}
                        style={{ background: `var(--${getStatusColor(user.status)}-soft)`, color: `var(--${getStatusColor(user.status)})` }}>
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="es-card">
            <div className="es-card-header">
              <span className="es-card-title">Activity Logs</span>
            </div>
            <ul style={{ padding: '16px 20px', margin: 0, listStyle: 'none' }}>
              {logs.map((log, idx) => (
                <li key={idx} style={{ display: 'flex', gap: 12, marginBottom: 14, fontSize: 13, color: 'var(--text-sub)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginTop: 7 }}></span>
                  {log}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="es-card">
          <div className="es-card-header">
            <span className="es-card-title">Recent Exams</span>
            <button className="es-view-all">Manage exams</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, padding: '20px' }}>
            {exams.map((exam, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ fontWeight: 600, marginBottom: 4 }}>{exam.title || 'Untitled'}</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-sub)' }}>{exam.subject || '—'}</p>
                  </div>
                  <span className={`es-status ${getStatusColor(exam.status)}`}
                    style={{ background: `var(--${getStatusColor(exam.status)}-soft)`, color: `var(--${getStatusColor(exam.status)})` }}>
                    {exam.status}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>{exam.date || '—'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
