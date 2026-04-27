import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Sidebar nav ───────────────────────────────────────────────
const NAV = [
  { label: 'Dashboard',    path: '/teacher/dashboard',        icon: '⊞', id: 'dashboard' },
  { label: 'Create Exam',  path: '/teacher/create-question',  icon: '✎', id: 'create' },
  { label: 'Manage Exams', path: '/teacher/manage-exams',     icon: '☰', id: 'manage' },
  { label: 'Questions',    path: '/teacher/questions',        icon: '?', id: 'questions' },
  { label: 'Students',     path: '/teacher/students',         icon: '👤', id: 'students' },
  { label: 'Results',      path: '/teacher/results',          icon: '📊', id: 'results' },
  { label: 'Profile',      path: '/teacher/profile',          icon: '◎', id: 'profile' },
]

// ── Stat card ─────────────────────────────────────────────────
function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-400 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

// ── Status badge ──────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    published: 'bg-green-100 text-green-700',
    draft:     'bg-amber-100 text-amber-700',
  }
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${map[status] || 'bg-gray-100 text-gray-500'}`}>
      {status}
    </span>
  )
}

// ── Simple bar chart (no lib needed) ─────────────────────────
function BarChart({ data }) {
  if (!data || data.length === 0) return (
    <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
      No performance data yet
    </div>
  )
  const max = Math.max(...data.map(d => d.avg), 1)
  const colors = ['bg-blue-500', 'bg-green-500', 'bg-amber-500', 'bg-purple-500', 'bg-red-400']
  return (
    <div className="flex items-end gap-4 h-36 px-2">
      {data.map((d, i) => (
        <div key={d.subject} className="flex flex-col items-center gap-1 flex-1">
          <span className="text-xs font-semibold text-gray-600">{Math.round(d.avg)}%</span>
          <div
            className={`w-full rounded-t-lg ${colors[i % colors.length]} transition-all`}
            style={{ height: `${(d.avg / max) * 100}px`, minHeight: '4px' }}
          />
          <span className="text-xs text-gray-400 truncate w-full text-center">{d.subject}</span>
        </div>
      ))}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────
function TeacherDashboard() {
  const navigate  = useNavigate()
  const firstName = localStorage.getItem('first_name') || 'Teacher'
  const teacherId = localStorage.getItem('user_id')

  // ── State ────────────────────────────────────────────────────
  const [stats, setStats]         = useState({ total_exams: 0, total_students: 0, total_questions: 0 })
  const [recentExams, setRecent]  = useState([])
  const [perfData, setPerf]       = useState([])
  const [loading, setLoading]     = useState(true)

  // ── Fetch dashboard data ──────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Fetch teacher's exams
        const examsRes  = await fetch(
          `http://localhost/exam-api/exam/get_teacher_exams.php?teacher_id=${teacherId}`
        )
        const examsData = await examsRes.json()

        if (examsData.success) {
          setRecent(examsData.exams || [])
          setStats({
            total_exams:     examsData.total_exams     || 0,
            total_students:  examsData.total_students  || 0,
            total_questions: examsData.total_questions || 0,
          })
          setPerf(examsData.performance || [])
        }
      } catch {
        // API not ready yet — dashboard still renders with empty state
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [teacherId])

  // ── Format date ───────────────────────────────────────────────
  const fmtDate = (d) => d
    ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div className="flex min-h-screen bg-gray-50" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside className="w-64 min-h-screen bg-[#0f172a] flex flex-col py-6 px-4 fixed left-0 top-0 z-10">
        <div className="flex items-center gap-2 mb-10 px-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <span className="text-white font-bold text-lg">
            Exam<span className="text-blue-400">Sphere</span>
          </span>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-left
                ${item.id === 'dashboard'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Teacher identity */}
        <div className="mt-4 mx-2 p-3 rounded-xl bg-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {firstName[0]}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{firstName}</p>
            <p className="text-slate-400 text-xs">Teacher</p>
          </div>
        </div>

        <button
          onClick={() => { localStorage.clear(); navigate('/login') }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition mt-2"
        >
          <span>⇥</span> Logout
        </button>
      </aside>

      {/* ── Main ── */}
      <main className="ml-64 flex-1 p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              Welcome back, {firstName} — here's your overview
            </p>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white w-52"
              />
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
              {firstName[0]}
            </div>
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <StatCard
            label="Total Exams"
            value={stats.total_exams}
            icon="📋"
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            label="Total Students"
            value={stats.total_students}
            icon="👥"
            color="bg-amber-50 text-amber-600"
          />
          <StatCard
            label="Total Questions"
            value={stats.total_questions}
            icon="❓"
            color="bg-blue-50 text-blue-600"
          />
        </div>

        {/* ── Bottom grid: recent exams + performance chart ── */}
        <div className="grid grid-cols-3 gap-6">

          {/* Recent exams table — 2/3 width */}
          <div className="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="font-bold text-gray-800">Recent Exams</h2>
              <button
                onClick={() => navigate('/teacher/manage-exams')}
                className="text-sm text-blue-600 hover:underline font-medium"
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-400 text-sm animate-pulse">Loading exams…</p>
              </div>
            ) : recentExams.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <span className="text-4xl">📋</span>
                <p className="text-gray-400 text-sm">No exams yet</p>
                <button
                  onClick={() => navigate('/teacher/create-question')}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-xl font-semibold hover:bg-blue-700 transition"
                >
                  + Create Your First Exam
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-400 text-xs uppercase tracking-wider">
                      <th className="text-left px-6 py-3 font-semibold">Exam Title</th>
                      <th className="text-left px-6 py-3 font-semibold">Date</th>
                      <th className="text-left px-6 py-3 font-semibold">Students</th>
                      <th className="text-left px-6 py-3 font-semibold">Status</th>
                      <th className="text-left px-6 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentExams.map(exam => (
                      <tr key={exam.exam_id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 font-medium text-gray-800">{exam.title}</td>
                        <td className="px-6 py-4 text-gray-500">{fmtDate(exam.start_time)}</td>
                        <td className="px-6 py-4 text-gray-500">{exam.student_count ?? 0}</td>
                        <td className="px-6 py-4"><StatusBadge status={exam.status} /></td>
                        <td className="px-6 py-4">
                          <button className="text-gray-400 hover:text-gray-700 text-lg font-bold transition">
                            ···
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Student performance chart — 1/3 width */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-800 mb-5">Student Performance</h2>
            {loading ? (
              <div className="flex items-center justify-center h-36">
                <p className="text-gray-400 text-sm animate-pulse">Loading…</p>
              </div>
            ) : (
              <BarChart data={perfData} />
            )}
            <p className="text-xs text-gray-400 mt-4 text-center">
              Average score by subject
            </p>
          </div>

        </div>

        {/* ── Quick actions ── */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            { label: 'Create New Question',  path: '/teacher/create-question', icon: '✎', color: 'bg-blue-600 text-white hover:bg-blue-700' },
            { label: 'Manage Exams',         path: '/teacher/manage-exams',    icon: '☰', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
            { label: 'View Results',         path: '/teacher/results',         icon: '📊', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
          ].map(action => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold transition shadow-sm ${action.color}`}
            >
              <span className="text-xl">{action.icon}</span>
              {action.label}
            </button>
          ))}
        </div>

      </main>
    </div>
  )
}

export default TeacherDashboard
