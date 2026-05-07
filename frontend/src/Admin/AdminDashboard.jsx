import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../Icons'
import '../Dashboard.css'

const BASE = "http://localhost/ExamSphere/backend"

function StatCard({ label, value, icon: IconComp, color, note }) {
  return (
    <div className="es-stat-card">
      <div className={`es-stat-icon ${color}`}>
        <IconComp />
      </div>
      <div>
        <div className="es-stat-label">{label}</div>
        <div className="es-stat-value">{value}</div>
        {note && <div className="es-stat-note">{note}</div>}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${BASE}/admin/get_stats.php`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setStats(d.stats)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="es-loading"><div className="es-spinner" /> Loading dashboard...</div>
  if (!stats) return <div className="es-empty">Could not load stats.</div>

  return (
    <div className="es-content">
      {/* ── Title ── */}
      <div>
        <h1 className="es-page-title">Admin Dashboard</h1>
        <p className="es-page-sub">Overview of users, exams, and system activity.</p>
      </div>

      {/* ── Stats row 1 ── */}
      <div className="es-stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Total Students" value={stats.total_students} icon={Icon.Students} color="blue" />
        <StatCard label="Total Teachers" value={stats.total_teachers} icon={Icon.Students} color="green" />
        <StatCard label="Total Exams" value={stats.total_exams} icon={Icon.Exam} color="purple" />
        <StatCard label="Active Exams" value={stats.active_exams} icon={Icon.Upcoming} color="amber" />
      </div>

      {/* ── Stats row 2 ── */}
      <div className="es-stats" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <StatCard label="Today's Submissions" value={stats.today_submissions} icon={Icon.Upcoming} color="blue" />
        <StatCard label="Average Score" value={`${stats.average_score}%`} icon={Icon.Score} color="purple" />
        <StatCard label="Security Alerts" value={stats.security_alerts} icon={Icon.Error} color="red" note="All clear" />
      </div>

      {/* ── Recent users table ── */}
      <div className="es-card">
        <div className="es-card-header">
          <span className="es-card-title">Recent Users</span>
        </div>
        <table className="es-table">
          <thead>
            <tr><th>Name</th><th>Role</th><th>Joined</th><th>Status</th></tr>
          </thead>
          <tbody>
            {(stats.recent_users || []).map((user, i) => (
              <tr key={i}>
                <td className="es-exam-name">{user.name}</td>
                <td>{user.role}</td>
                <td className="es-date">{user.joined}</td>
                <td><span className="es-status" style={{ background: 'rgba(16,185,129,0.10)', color: '#10b981' }}>Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Quick‑action button at the bottom ── */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -4 }}>
        <button
          className="es-btn-start"
          onClick={() => navigate('/admin/exams')}
          style={{ padding: '10px 20px', fontSize: 14 }}
        >
          Manage Exams →
        </button>
      </div>
    </div>
  )
}
