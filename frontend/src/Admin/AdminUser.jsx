import { useState, useEffect } from 'react'
import { Icon } from '../Icons'

const BASE = 'http://localhost/ExamSphere/backend'

function statusStyle(status) {
  const map = {
    Active:  { color: '#10b981', bg: 'rgba(16,185,129,0.10)' },
    Pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
    New:     { color: '#6366f1', bg: 'rgba(99,102,241,0.10)' },
    Banned:  { color: '#ef4444', bg: 'rgba(239,68,68,0.10)' },
  }
  return map[status] || { color: '#6b7280', bg: 'rgba(107,114,128,0.10)' }
}

export default function AdminUser() {
  const [users,      setUsers]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [showModal,  setShowModal]  = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [formData,   setFormData]   = useState({ name: '', email: '', role: 'Student', status: 'Active' })
  const [actionMsg,  setActionMsg]  = useState('')

  useEffect(() => {
    fetch(`${BASE}/admin/get_users.php`)
      .then(r => r.json())
      .then(data => setUsers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u => {
    const matchSearch = (u.name  || '').toLowerCase().includes(search.toLowerCase()) ||
                        (u.email || '').toLowerCase().includes(search.toLowerCase())
    const matchRole   = roleFilter === 'All' || u.role === roleFilter
    return matchSearch && matchRole
  })

  const openAdd = () => {
    setEditTarget(null)
    setFormData({ name: '', email: '', role: 'Student', status: 'Active' })
    setShowModal(true)
  }

  const openEdit = (user) => {
    setEditTarget(user)
    setFormData({ name: user.name, email: user.email, role: user.role, status: user.status })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim()) return
    
    // Split name into first and last for the backend if needed, or send as is
    const [first, ...lastParts] = formData.name.trim().split(' ')
    const last = lastParts.join(' ') || 'User'

    const endpoint = editTarget
      ? `${BASE}/admin/update_user.php`
      : `${BASE}/admin/add_user.php`
      
    const body = {
      ...formData,
      first_name: first,
      last_name: last,
      user_id: editTarget ? editTarget.id : null,
      // Backend expects lowercase roles usually, but we check what's already there
      role: formData.role.toLowerCase() 
    }

    try {
      const res  = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (data.success) {
        if (editTarget) {
          setUsers(prev => prev.map(u => u.id === editTarget.id ? { ...u, ...formData } : u))
        } else {
          // Re-fetch or manually add
          setUsers(prev => [...prev, { 
            id: data.user_id, 
            ...formData, 
            joined: new Date().toLocaleDateString('en-GB') 
          }])
        }
        setShowModal(false)
        setActionMsg(editTarget ? 'User updated.' : 'User added.')
        setTimeout(() => setActionMsg(''), 3000)
      } else {
        alert('Error: ' + data.message)
      }
    } catch {
      setActionMsg('Could not connect to server.')
      setTimeout(() => setActionMsg(''), 3000)
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name}?`)) return
    try {
      const res  = await fetch(`${BASE}/admin/delete_user.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, role: user.role }),
      })
      const data = await res.json()
      if (data.success) {
        setUsers(prev => prev.filter(u => u.id !== user.id))
        setActionMsg('User deleted.')
        setTimeout(() => setActionMsg(''), 3000)
      }
    } catch {
      setActionMsg('Could not connect to server.')
      setTimeout(() => setActionMsg(''), 3000)
    }
  }

  return (
    <div className="es-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="es-page-title">User Management</h1>
          <p className="es-page-sub">View and manage all students, teachers, and admins.</p>
        </div>
        <button className="es-btn-start" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          + Add User
        </button>
      </div>

      {actionMsg && (
        <div style={{ padding: '10px 16px', borderRadius: 8, fontSize: 13, background: 'rgba(16,185,129,0.10)', color: '#10b981', fontWeight: 600 }}>
          {actionMsg}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="es-search" style={{ flex: 1 }}>
          <Icon.Search style={{ width: 14, height: 14, stroke: 'var(--text-muted)', fill: 'none', flexShrink: 0 }} />
          <input type="text" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-sub)', fontSize: 13, cursor: 'pointer' }}>
          {['All', 'Student', 'Teacher', 'Admin'].map(r => <option key={r}>{r}</option>)}
        </select>
      </div>

      <div className="es-card">
        <div className="es-card-header">
          <span className="es-card-title">All Users</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="es-loading"><div className="es-spinner" /> Loading users</div>
        ) : filtered.length === 0 ? (
          <div className="es-empty">No users found.</div>
        ) : (
          <table className="es-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => {
                const s = statusStyle(user.status)
                return (
                  <tr key={i}>
                    <td className="es-exam-name">{user.name}</td>
                    <td className="es-date">{user.email}</td>
                    <td><span className="es-subject-badge" style={{ color: 'var(--text-sub)', background: 'var(--bg-hover)' }}>{user.role}</span></td>
                    <td><span className="es-status" style={{ color: s.color, background: s.bg }}>{user.status}</span></td>
                    <td className="es-date">{user.joined}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => openEdit(user)} style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6 }}>Edit</button>
                        <button onClick={() => handleDelete(user)} style={{ fontSize: 12, fontWeight: 600, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 8px', borderRadius: 6 }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 16, padding: 28, width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.25)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-main)', marginBottom: 20 }}>{editTarget ? 'Edit User' : 'Add New User'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[{ label: 'Full Name', field: 'name', type: 'text', placeholder: 'e.g. John Smith' }, { label: 'Email', field: 'email', type: 'email', placeholder: 'e.g. john@ciu.edu.tr' }].map(({ label, field, type, placeholder }) => (
                <div key={field}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', display: 'block', marginBottom: 5 }}>{label}</label>
                  <input
                    type={type} placeholder={placeholder} value={formData[field]}
                    onChange={e => setFormData(f => ({ ...f, [field]: e.target.value }))}
                    style={{ marginTop: 4, width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-hover)', color: 'var(--text-main)', fontSize: 13 }}
                  />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[{ label: 'Role', field: 'role', opts: ['Student', 'Teacher', 'Admin'] }, { label: 'Status', field: 'status', opts: ['Active', 'Pending', 'New', 'Banned'] }].map(({ label, field, opts }) => (
                  <div key={field}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)', display: 'block', marginBottom: 5 }}>{label}</label>
                    <select
                      value={formData[field]}
                      onChange={e => setFormData(f => ({ ...f, [field]: e.target.value }))}
                      style={{ marginTop: 4, width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-hover)', color: 'var(--text-main)', fontSize: 13, cursor: 'pointer' }}
                    >
                      {opts.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <button onClick={handleSave} className="es-btn-start" style={{ flex: 1, padding: '10px 0', fontSize: 14 }}>{editTarget ? 'Save Changes' : 'Add User'}</button>
              <button onClick={() => setShowModal(false)} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-hover)', color: 'var(--text-sub)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
