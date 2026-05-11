import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Icon } from './Icons'

function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

function validateCIUEmail(email) {
  const studentRx = /^[0-9]{8}@student\.ciu\.edu\.tr$/i
  const staffRx   = /^[a-z0-9._%+-]+@ciu\.edu\.tr$/i
  return studentRx.test(email) || staffRx.test(email)
}

function validatePassword(password) {
  if (password.length < 8) return 'At least 8 characters required.'
  if (!/[A-Z]/.test(password)) return 'Must include an uppercase letter.'
  if (!/[0-9]/.test(password)) return 'Must include a number.'
  return ''
}

const API_CONFIRM = 'http://localhost/ExamSphere/backend/auth/password_reset_confirm.php'

function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const submitRef = useRef(0)

  const [form, setForm] = useState({
    email: '',
    code: '',
    password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    const pre = location.state?.email
    if (pre && typeof pre === 'string') {
      setForm((f) => ({ ...f, email: pre.toLowerCase() }))
    }
  }, [location.state])

  const validate = (fields = form) => {
    const errs = {}
    if (!fields.email) errs.email = 'Email is required.'
    else if (!validateCIUEmail(fields.email))
      errs.email = 'Use your CIU email (e.g. 22201315@student.ciu.edu.tr or name@ciu.edu.tr).'

    const digits = String(fields.code || '').replace(/\D/g, '')
    if (digits.length !== 6) errs.code = 'Enter the 6-digit code from your email.'

    if (!fields.password) errs.password = 'Password is required.'
    else {
      const e = validatePassword(fields.password)
      if (e) errs.password = e
    }
    if (!fields.confirm_password) errs.confirm_password = 'Please confirm your password.'
    else if (fields.password !== fields.confirm_password)
      errs.confirm_password = 'Passwords do not match.'
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const v = name === 'code' ? value.replace(/\D/g, '').slice(0, 6) : sanitize(value)
    const updated = { ...form, [name]: name === 'email' ? v.toLowerCase() : v }
    setForm(updated)
    if (touched[name]) setErrors(validate(updated))
  }

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
    setErrors(validate())
  }

  const fieldClass = (name) =>
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      errors[name] && touched[name]
        ? 'ring-2 ring-red-400 focus:ring-red-400'
        : 'focus:ring-blue-500'
    }`

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, code: true, password: true, confirm_password: true })
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)
    setMessage('')

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)
      const res = await fetch(API_CONFIRM, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          email: form.email.toLowerCase(),
          code: form.code,
          password: form.password,
          confirm_password: form.confirm_password,
        }),
      })
      clearTimeout(timeout)
      if (thisSubmit !== submitRef.current) return

      const raw = await res.text()
      let data
      try {
        data = JSON.parse(raw)
      } catch {
        setMessage(
          /mysqli|Fatal error|Connection refused/i.test(raw)
            ? 'Server error: start MySQL in XAMPP.'
            : 'Server returned invalid response.',
        )
        setMessageType('error')
        return
      }
      if (data.success) {
        setMessage(data.message || 'Password updated.')
        setMessageType('success')
        setTimeout(() => navigate('/login'), 1500)
      } else {
        setMessage(data.message || 'Reset failed.')
        setMessageType('error')
      }
    } catch (err) {
      setMessage(
        err.name === 'AbortError'
          ? 'Request timed out.'
          : 'Cannot reach server. Check Apache and the URL (localhost / 127.0.0.1).',
      )
      setMessageType('error')
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg p-10 md:p-14">
        <h1 className="text-2xl font-bold mb-2">
          <span className="text-blue-600">Exam</span>Sphere
        </h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-1">Reset password</h2>
        <p className="text-xs text-gray-400 mb-8">
          Enter the 6-digit code from your email and choose a new password (same rules as sign-up: 8+ chars, one uppercase letter, one number).
        </p>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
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
            <input
              type="text"
              name="code"
              inputMode="numeric"
              placeholder="6-digit code"
              value={form.code}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="one-time-code"
              className={fieldClass('code')}
            />
            {errors.code && touched.code && (
              <p className="text-xs text-red-500 mt-1">{errors.code}</p>
            )}
          </div>

          <div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="New password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('password') + ' pr-16'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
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

          <div>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirm_password"
                placeholder="Confirm new password"
                value={form.confirm_password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('confirm_password') + ' pr-16'}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.confirm_password && touched.confirm_password && (
              <p className="text-xs text-red-500 mt-1">{errors.confirm_password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold hover:opacity-90 transition disabled:opacity-60 mt-2"
          >
            {loading ? 'Updating…' : 'Reset password'}
          </button>

          {message && (
            <div
              className={`flex items-center justify-center gap-2 text-sm ${
                messageType === 'success' ? 'text-green-600' : 'text-red-500'
              }`}
            >
              {messageType === 'success' ? (
                <Icon.Success className="w-4 h-4 shrink-0" />
              ) : (
                <Icon.Error className="w-4 h-4 shrink-0" />
              )}
              <span>{message}</span>
            </div>
          )}
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          <Link to="/forgot-password" className="text-blue-600 hover:underline mr-4">
            Resend code
          </Link>
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default ResetPassword
