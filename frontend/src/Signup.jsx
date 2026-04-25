import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'

// ── Sanitization ─────────────────────────────────────────────
// Strip characters that could be used for XSS or injection attacks
function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

// ── CIU Email Validation ─────────────────────────────────────
// Student  → 8 digits @ student.ciu.edu.tr  (e.g. 22201315@student.ciu.edu.tr)
// Teacher  → name @ ciu.edu.tr              (e.g. gakdur@ciu.edu.tr)
const STUDENT_EMAIL_RX = /^([0-9]{8})@student\.ciu\.edu\.tr$/i
const TEACHER_EMAIL_RX = /^[a-z0-9._%+-]+@ciu\.edu\.tr$/i

function detectRole(email) {
  if (STUDENT_EMAIL_RX.test(email)) return 'student'
  if (TEACHER_EMAIL_RX.test(email)) return 'teacher'
  return null
}

// Auto-extract the 8-digit student number from the email prefix
function extractStudentNumber(email) {
  const match = email.match(STUDENT_EMAIL_RX)
  return match ? match[1] : null
}

// ── Password Validation ───────────────────────────────────────
// Enforce strong password rules: length, uppercase, and numeric character
function validatePassword(password) {
  if (password.length < 8)     return 'At least 8 characters required.'
  if (!/[A-Z]/.test(password)) return 'Must include an uppercase letter.'
  if (!/[0-9]/.test(password)) return 'Must include a number.'
  return ''
}

// ── Component ─────────────────────────────────────────────────
function Signup() {
  const navigate  = useNavigate()
  const submitRef = useRef(0)

  const [form, setForm] = useState({
    first_name:       '',
    last_name:        '',
    email:            '',
    password:         '',
    confirm_password: '',
    group_name:       '',   // optional, students only
  })
  const [errors, setErrors]             = useState({})
  const [touched, setTouched]           = useState({})
  const [message, setMessage]           = useState('')
  const [loading, setLoading]           = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm,  setShowConfirm]  = useState(false)

  // Derive role live so badge and group field appear as user types email
  const detectedRole  = detectRole(form.email)
  const studentNumber = extractStudentNumber(form.email)

  // ── Validation ───────────────────────────────────────────────
  const validate = (fields = form) => {
    const errs = {}

    if (!fields.first_name.trim()) errs.first_name = 'First name is required.'
    if (!fields.last_name.trim())  errs.last_name  = 'Last name is required.'

    if (!fields.email) {
      errs.email = 'Email is required.'
    } else if (!detectRole(fields.email)) {
      errs.email = 'Use your CIU email (e.g. 22201315@student.ciu.edu.tr or name@ciu.edu.tr).'
    }

    if (!fields.password) {
      errs.password = 'Password is required.'
    } else {
      const e = validatePassword(fields.password)
      if (e) errs.password = e
    }

    if (!fields.confirm_password) {
      errs.confirm_password = 'Please confirm your password.'
    } else if (fields.password !== fields.confirm_password) {
      errs.confirm_password = 'Passwords do not match.'
    }

    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    // Sanitize input on every keystroke before storing in state
    const updated = { ...form, [name]: sanitize(value) }
    setForm(updated)
    // Re-validate live only after the field has been touched (blur) once
    if (touched[name]) setErrors(validate(updated))
  }

  const handleBlur = (e) => {
    // Mark field as touched so errors show after the user leaves it
    setTouched(t => ({ ...t, [e.target.name]: true }))
    setErrors(validate())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    // Mark all fields touched so all errors surface on submit
    setTouched({
      first_name: true, last_name: true, email: true,
      password: true, confirm_password: true,
    })

    // Block submission if client-side validation fails
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    // Increment submit counter to detect and discard stale requests
    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)

    const role    = detectRole(form.email)
    const payload = {
      first_name:       form.first_name,
      last_name:        form.last_name,
      email:            form.email.toLowerCase(),
      password:         form.password,
      confirm_password: form.confirm_password,
      role,
      // Student-specific: send extracted student_number so PHP just inserts it
      ...(role === 'student' && { student_number: extractStudentNumber(form.email) }),
      ...(role === 'student' && form.group_name && { group_name: form.group_name }),
    }

    try {
      const controller = new AbortController()
      const timeout    = setTimeout(() => controller.abort(), 10000)

      const res = await fetch('http://localhost/exam-api/signup.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        signal:  controller.signal,
        body:    JSON.stringify(payload),
      })
      clearTimeout(timeout)

      // Discard response if a newer submit has since been triggered
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()
      if (data.success) {
        setMessage('✅ Account created! You can now log in.')
        setTimeout(() => navigate('/login'), 1500)
      } else {
        setMessage('❌ ' + data.message)
      }
    } catch (err) {
      setMessage(err.name === 'AbortError' ? '❌ Request timed out.' : '❌ Could not connect to server.')
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  // Apply red ring styling to a field if it has an error and has been touched
  const fieldClass = (name) =>
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      errors[name] && touched[name]
        ? 'ring-2 ring-red-400 focus:ring-red-400'
        : 'focus:ring-blue-500'
    }`

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">

        {/* ── LEFT SIDE: form ── */}
        <div className="p-10 md:p-16 flex flex-col justify-center">

          <h1 className="text-2xl font-bold mb-6">
            <span className="text-blue-600">Exam</span>Sphere
          </h1>

          <h2 className="text-lg font-semibold text-gray-700 mb-1">
            Create your account
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Use your CIU institutional email — your role is detected automatically
          </p>

          {/* Live role badge — appears as soon as a valid CIU email is typed */}
          {detectedRole && (
            <div className={`inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full text-xs font-semibold w-fit
              ${detectedRole === 'student' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
              <span className={`w-2 h-2 rounded-full ${detectedRole === 'student' ? 'bg-blue-500' : 'bg-green-500'}`} />
              {detectedRole === 'student' ? '🎓 Student account' : '👩‍🏫 Teacher account'}
            </div>
          )}

          {/* Google OAuth */}
          <div className="mb-4">
            <GoogleOAuthProvider clientId="21150760737-8mtbr1rd3cmfrs5afthh3tv4qe5svl9k.apps.googleusercontent.com">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  const res  = await fetch('http://localhost/backend/auth/google.php', {
                    method:  'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body:    JSON.stringify({ token: credentialResponse.credential }),
                  })
                  const data = await res.json()
                  if (data.success) {
                    localStorage.setItem('authToken', data.token)
                    localStorage.setItem('user', JSON.stringify(data.user))
                    setMessage('✅ Account created! Welcome, ' + data.user.name + '!')
                  } else {
                    setMessage('❌ Google sign up failed.')
                  }
                }}
                onError={() => setMessage('❌ Google sign up failed.')}
              />
            </GoogleOAuthProvider>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or continue with email</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>

            {/* First Name + Last Name side by side */}
            <div className="flex gap-3">
              <div className="w-1/2">
                <input
                  type="text"
                  name="first_name"
                  placeholder="First Name"
                  value={form.first_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass('first_name')}
                />
                {errors.first_name && touched.first_name && (
                  <p className="text-xs text-red-500 mt-1">{errors.first_name}</p>
                )}
              </div>
              <div className="w-1/2">
                <input
                  type="text"
                  name="last_name"
                  placeholder="Last Name"
                  value={form.last_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass('last_name')}
                />
                {errors.last_name && touched.last_name && (
                  <p className="text-xs text-red-500 mt-1">{errors.last_name}</p>
                )}
              </div>
            </div>

            {/* Email — CIU only */}
            <div>
              <input
                type="email"
                name="email"
                placeholder="CIU email (e.g. 22201315@student.ciu.edu.tr)"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="email"
                className={fieldClass('email')}
              />
              {errors.email && touched.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
              {/* Show auto-extracted student number as confirmation hint */}
              {detectedRole === 'student' && studentNumber && (
                <p className="text-xs text-blue-500 mt-1">
                  ✓ Student number detected: <strong>{studentNumber}</strong>
                </p>
              )}
            </div>

            {/* Group / Class — only shown when student email detected */}
            {detectedRole === 'student' && (
              <div>
                <input
                  type="text"
                  name="group_name"
                  placeholder="Group / Class (optional, e.g. CMPE-3A)"
                  value={form.group_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass('group_name')}
                />
              </div>
            )}

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('password') + ' pr-16'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-3.5 text-xs text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
              {errors.password && touched.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirm_password"
                placeholder="Confirm Password"
                value={form.confirm_password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('confirm_password') + ' pr-16'}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(v => !v)}
                className="absolute right-3 top-3.5 text-xs text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
              {errors.confirm_password && touched.confirm_password && (
                <p className="text-xs text-red-500 mt-1">{errors.confirm_password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>

            {message && (
              <p className={`text-sm text-center mt-2 ${message.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>
                {message}
              </p>
            )}
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 cursor-pointer">
              Login
            </Link>
          </p>
        </div>

        {/* ── RIGHT SIDE: illustration ── */}
        <div className="hidden md:flex bg-blue-50 items-center justify-center p-10 relative">
          <img
            src="/exam_img.png"
            alt="Exam Illustration"
            className="w-full max-w-md"
          />
        </div>

      </div>
    </div>
  )
}

export default Signup
