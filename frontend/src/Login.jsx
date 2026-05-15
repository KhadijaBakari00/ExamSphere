import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { Icon } from './Icons'

// ── Rate limiting ────────────────────────────────────────────
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

function getAttempts() {
  try { return JSON.parse(sessionStorage.getItem('login_attempts') || '[]') } catch { return [] }
}
function recordAttempt() {
  const now = Date.now()
  const attempts = getAttempts().filter(t => now - t < RATE_LIMIT_WINDOW_MS)
  attempts.push(now)
  sessionStorage.setItem('login_attempts', JSON.stringify(attempts))
  return attempts.length
}
function clearAttempts() { sessionStorage.removeItem('login_attempts') }
function getRemainingAttempts() {
  const now = Date.now()
  const attempts = getAttempts().filter(t => now - t < RATE_LIMIT_WINDOW_MS)
  return RATE_LIMIT_MAX - attempts.length
}

// ── Sanitization & validation ────────────────────────────────
function sanitize(str) { return str.replace(/[<>"'`]/g, '').trim() }

function validateCIUEmail(email) {
  const studentRx = /^[0-9]{8}@student\.ciu\.edu\.tr$/i
  const staffRx   = /^[a-z0-9._%+-]+@ciu\.edu\.tr$/i
  if (studentRx.test(email)) return { valid: true, role: 'student' }
  if (staffRx.test(email))   return { valid: true, role: 'staff' }
  return { valid: false, role: null }
}

function validatePassword(password) {
  if (password.length < 8)       return 'At least 8 characters required.'
  if (!/[A-Z]/.test(password))   return 'Must include an uppercase letter.'
  if (!/[0-9]/.test(password))   return 'Must include a number.'
  return ''
}

// ── Component ────────────────────────────────────────────────
function Login() {
  const navigate    = useNavigate()
  const submitRef   = useRef(0)

  const [form, setForm]               = useState({ email: '', password: '' })
  const [errors, setErrors]           = useState({})
  const [touched, setTouched]         = useState({})
  const [message, setMessage]         = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading]         = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const validate = (fields = form) => {
    const errs = {}
    if (!fields.email) {
      errs.email = 'Email is required.'
    } else {
      const { valid } = validateCIUEmail(fields.email)
      if (!valid)
        errs.email = 'Use your CIU email (e.g. 22201315@student.ciu.edu.tr or name@ciu.edu.tr).'
    }
    if (!fields.password) {
      errs.password = 'Password is required.'
    } else {
      const e = validatePassword(fields.password)
      if (e) errs.password = e
    }
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const updated = { ...form, [name]: sanitize(value) }
    setForm(updated)
    if (touched[name]) setErrors(validate(updated))
  }

  const handleBlur = (e) => {
    setTouched(t => ({ ...t, [e.target.name]: true }))
    setErrors(validate())
  }

  const redirectByRole = (role) => {
    if (role === 'student') navigate('/dashboard')
    else if (role === 'teacher') navigate('/teacher/dashboard')
    else if (role === 'admin') navigate('/admin')//- /admin.dashboard
    else navigate('/')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const remaining = getRemainingAttempts()
    if (remaining <= 0) {
      setMessage('Too many failed attempts. Please wait 15 minutes.')
      setMessageType('error')
      return
    }

    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)
    setMessage('')

    try {
      const controller = new AbortController()
      const timeout    = setTimeout(() => controller.abort(), 10000)

      const res = await fetch('http://localhost/ExamSphere/backend/auth/Login.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify({ email: form.email.toLowerCase(), password: form.password }),
      })
      clearTimeout(timeout)
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()

      if (data.success) {
        clearAttempts()
        localStorage.setItem('user_id', data.id)
        localStorage.setItem('role',        data.role)
        localStorage.setItem('first_name',  data.first_name)
        if (data.role === 'student') {
          localStorage.setItem('student_number', data.student_number)
        }
        if (data.profile_picture_url) {
          localStorage.setItem('profile_picture_url', data.profile_picture_url)
        } else {
          localStorage.removeItem('profile_picture_url')
        }
        setMessage('Welcome, ' + data.first_name + '!')
        setMessageType('success')
        redirectByRole(data.role)
      } else {
        const left = RATE_LIMIT_MAX - recordAttempt()
        setMessage(
          `${data.message}${left > 0
            ? ` (${left} attempt${left !== 1 ? 's' : ''} left)`
            : ' — account locked for 15 min.'}`
        )
        setMessageType('error')
      }
    } catch (err) {
      setMessage(err.name === 'AbortError' ? 'Request timed out.' : 'Could not connect to server.')
      setMessageType('error')
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  const fieldClass = (name) =>
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      errors[name] && touched[name]
        ? 'ring-2 ring-red-400 focus:ring-red-400'
        : 'focus:ring-blue-500'
    }`

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">

        {/* ── LEFT: form ── */}
        <div className="p-10 md:p-16 flex flex-col justify-center">
          <h1 className="text-2xl font-bold mb-10">
            <span className="text-blue-600">Exam</span>Sphere
          </h1>

          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            Login to your account
          </h2>
          <p className="text-xs text-gray-400 mb-6">
            Use your CIU institutional email address
          </p>

          {/* Google OAuth */}
          <div className="mb-6">
            <GoogleOAuthProvider clientId="21150760737-8mtbr1rd3cmfrs5afthh3tv4qe5svl9k.apps.googleusercontent.com">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  const res  = await fetch('http://localhost/ExamSphere/backend/auth/google.php', {
                    method:  'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body:    JSON.stringify({ token: credentialResponse.credential }),
                  })
                  const data = await res.json()
                  if (data.success) {
                    clearAttempts()
                    localStorage.setItem('user_id', data.id)
                    localStorage.setItem('role',       data.role)
                    localStorage.setItem('first_name', data.first_name)
                    setMessage('Welcome, ' + data.first_name + '!')
                    setMessageType('success')
                    redirectByRole(data.role)
                  } else {
                    setMessage('Google sign-in failed.')
                    setMessageType('error')
                  }
                }}
                onError={() => { setMessage('Google sign-in failed.'); setMessageType('error') }}
              />
            </GoogleOAuthProvider>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or continue with email</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Your CIU email address"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="email"
                className={fieldClass('email')}
              />
              {errors.email && touched.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="current-password"
                  className={fieldClass('password') + ' pr-16'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700"
                  tabIndex={-1}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && touched.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <Link
              to="/forgot-password"
              className="block text-sm text-gray-500 hover:text-blue-600"
            >
              Forgot password?
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? 'Logging in…' : 'Login'}
            </button>

            {message && (
              <div className={`flex items-center justify-center gap-2 text-sm mt-2 ${messageType === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                {messageType === 'success' ? <Icon.Success className="w-4 h-4" /> : <Icon.Error className="w-4 h-4" />}
                <span>{message}</span>
              </div>
            )}
          </form>
        </div>

        {/* ── RIGHT: illustration ── */}
        <div className="hidden md:flex bg-white items-center justify-center p-4 relative">
          <img
            src="/exam_img.png"
            alt="Exam Illustration"
            className="w-full max-w-xl object-contain"
          />
          <Link
            to="/signup"
            className="absolute top-6 right-6 px-5 py-2 border border-blue-200 rounded-full text-sm font-medium text-blue-700 hover:bg-blue-100 transition"
          >
            Sign Up
          </Link>
        </div>

      </div>
    </div>
  )
}

export default Login
