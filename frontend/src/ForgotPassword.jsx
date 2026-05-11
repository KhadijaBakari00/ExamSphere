import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from './Icons'

function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

function validateCIUEmail(email) {
  const studentRx = /^[0-9]{8}@student\.ciu\.edu\.tr$/i
  const staffRx   = /^[a-z0-9._%+-]+@ciu\.edu\.tr$/i
  return studentRx.test(email) || staffRx.test(email)
}

const API_REQUEST = 'http://localhost/ExamSphere/backend/auth/password_reset_request.php'

function ForgotPassword() {
  const navigate = useNavigate()
  const submitRef = useRef(0)

  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading] = useState(false)
  const [codeSent, setCodeSent] = useState(false)

  const fieldClass =
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      error && touched ? 'ring-2 ring-red-400 focus:ring-red-400' : 'focus:ring-blue-500'
    }`

  const sendCode = async (e) => {
    e?.preventDefault?.()
    setTouched(true)
    const em = sanitize(email).toLowerCase()
    if (!em) {
      setError('Email is required.')
      return
    }
    if (!validateCIUEmail(em)) {
      setError('Use your CIU email (e.g. 22201315@student.ciu.edu.tr or name@ciu.edu.tr).')
      return
    }
    setError('')

    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)
    setMessage('')

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)
      const res = await fetch(API_REQUEST, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ email: em }),
      })
      clearTimeout(timeout)
      if (thisSubmit !== submitRef.current) return

      const raw = await res.text()
      let data
      try {
        data = JSON.parse(raw)
      } catch {
        const hint =
          /mysqli|Fatal error|Connection refused/i.test(raw)
            ? 'Server error: start MySQL in XAMPP.'
            : 'Server returned invalid response. Check Apache and PHP logs.'
        setMessage(hint)
        setMessageType('error')
        setCodeSent(false)
        return
      }
      if (data.success) {
        setMessage(data.message || 'Check your inbox for the code.')
        setMessageType('success')
        setCodeSent(true)
      } else {
        setMessage(data.message || 'Request failed.')
        setMessageType('error')
        setCodeSent(false)
      }
    } catch (err) {
      setMessage(
        err.name === 'AbortError'
          ? 'Request timed out.'
          : 'Cannot reach server. Use http://localhost:5173 (or 127.0.0.1) and ensure Apache is running in XAMPP.',
      )
      setMessageType('error')
      setCodeSent(false)
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg p-10 md:p-14">
        <h1 className="text-2xl font-bold mb-2">
          <span className="text-blue-600">Exam</span>Sphere
        </h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-1">Forgot password</h2>
        <p className="text-xs text-gray-400 mb-8">
          Enter your CIU email. We will send a 6-digit code.
        </p>

        <form className="space-y-5" onSubmit={sendCode} noValidate>
          <div>
            <input
              type="email"
              name="email"
              placeholder="Your CIU email address"
              value={email}
              onChange={(e) => setEmail(sanitize(e.target.value))}
              onBlur={() => setTouched(true)}
              autoComplete="email"
              disabled={loading}
              className={fieldClass}
            />
            {error && touched && <p className="text-xs text-red-500 mt-1">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {loading ? 'Sending…' : 'Send code'}
          </button>

          <button
            type="button"
            onClick={() =>
              navigate('/reset-password', {
                state: { email: sanitize(email).toLowerCase() || undefined },
              })
            }
            className="w-full py-3 rounded-full border-2 border-blue-500 text-blue-600 font-semibold hover:bg-blue-50 transition"
          >
            Enter code and new password
          </button>

          {codeSent && (
            <p className="text-center text-xs text-green-600">
              Code sent — check your inbox (and spam), then use the button above.
            </p>
          )}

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

        <p className="mt-8 text-center text-sm text-gray-500 space-x-4">
          <Link to="/login" className="text-blue-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
