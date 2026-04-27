import React, { useState, useRef } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'

// Max failed attempts allowed before lockout
const RATE_LIMIT_MAX = 5
// Sliding window duration for tracking attempts (15 minutes)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

// Strip characters that could be used for XSS or injection attacks
function sanitize(str) {
  return str.replace(/[<>"'`]/g, '').trim()
}

// Validate email format using a standard RFC-safe regex
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

// Enforce strong password rules: length, uppercase, and numeric character
function validatePassword(password) {
  if (password.length < 8) return 'At least 8 characters required.'
  if (!/[A-Z]/.test(password)) return 'Must include an uppercase letter.'
  if (!/[0-9]/.test(password)) return 'Must include a number.'
  return ''
}

// Read stored login attempt timestamps from sessionStorage
function getAttempts() {
  try { return JSON.parse(sessionStorage.getItem('login_attempts') || '[]') } catch { return [] }
}

// Record a new failed attempt, pruning those outside the time window first
function recordAttempt() {
  const now = Date.now()
  const attempts = getAttempts().filter(t => now - t < RATE_LIMIT_WINDOW_MS)
  attempts.push(now)
  sessionStorage.setItem('login_attempts', JSON.stringify(attempts))
  return attempts.length
}

// Clear attempts from storage on successful login
function clearAttempts() {
  sessionStorage.removeItem('login_attempts')
}

// Calculate how many attempts the user has left before lockout
function getRemainingAttempts() {
  const now = Date.now()
  // Only count attempts within the current time window
  const attempts = getAttempts().filter(t => now - t < RATE_LIMIT_WINDOW_MS)
  return RATE_LIMIT_MAX - attempts.length
}

function Login() {
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: "", password: "" })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  // Ref to prevent stale state updates from overlapping submits
  const submitRef = useRef(0)

  // Run all field validations and return an errors object
  const validate = (fields = form) => {
    const errs = {}
    // Email: required + format check
    if (!fields.email) errs.email = 'Email is required.'
    else if (!validateEmail(fields.email)) errs.email = 'Enter a valid email address.'
    // Password: required + strength rules
    if (!fields.password) errs.password = 'Password is required.'
    else { const e = validatePassword(fields.password); if (e) errs.password = e }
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

    // Mark all fields touched so all errors surface on submit
    setTouched({ email: true, password: true })

    // Block submission if client-side validation fails
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    //Admin login checks TEMPORARY
if (
  form.email.toLowerCase() === "admin@example.com" &&
  form.password === "Admin12345678"
) {

  localStorage.setItem("role", "admin")
  localStorage.setItem("first_name", "Admin")

  setMessage("✅ Welcome Admin!")

  setTimeout(() => {
    navigate("/admin")
  }, 500)

  return
}


    // Block submission if the user has exceeded the allowed attempt count
    const remaining = getRemainingAttempts()
    if (remaining <= 0) {
      setMessage("❌ Too many failed attempts. Please wait 15 minutes.")
      return
    }

    // Increment submit counter to detect and discard stale requests
    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)
    setMessage("")

    try {
      // Abort the request automatically after 10 seconds to avoid hanging
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 10000)

      const res = await fetch("http://localhost/exam-api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        // Normalize email to lowercase to avoid case-sensitive mismatches
        body: JSON.stringify({ email: form.email.toLowerCase(), password: form.password }),
      })
      clearTimeout(timeout)

      // Discard response if a newer submit has since been triggered
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()

      if (data.success) {
        // Reset rate limit tracking on successful login
        clearAttempts()
        localStorage.setItem("student_id", data.student_id)
        localStorage.setItem("first_name", data.first_name)
        setMessage("✅ Welcome, " + data.first_name + "!")
      } else {
        // Record the failed attempt and warn user of remaining tries
        const left = RATE_LIMIT_MAX - recordAttempt()
        setMessage(`❌ ${data.message}${left > 0 ? ` (${left} attempt${left !== 1 ? 's' : ''} left)` : ' — account locked for 15 min.'}`)

        //after user selcts roles
         if (data.role === "admin") {
    navigate("/admin")
  } else {
    navigate("/dashboard") // student page
  }
      }
    } catch (err) {
      // Distinguish between a timeout abort and a general network failure
      setMessage(err.name === 'AbortError' ? "❌ Request timed out." : "❌ Could not connect to server.")
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  // Apply red ring styling to a field if it has an error and has been touched
  const fieldClass = (name) =>
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      errors[name] && touched[name] ? 'ring-2 ring-red-400 focus:ring-red-400' : 'focus:ring-indigo-500'
    }`

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
        <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">

          {/* LEFT SIDE */}
          <div className="p-10 md:p-16 flex flex-col justify-center">
            <h1 className="text-2xl font-bold mb-10">
              <span className="text-indigo-600">Exam</span>Sphere
            </h1>

            <h2 className="text-lg font-semibold text-gray-700 mb-6">
              Login to your account.
            </h2>

            <div className="flex items-center gap-4 mb-6">
              <GoogleOAuthProvider clientId="21150760737-8mtbr1rd3cmfrs5afthh3tv4qe5svl9k.apps.googleusercontent.com">
  <GoogleLogin
    onSuccess={async (credentialResponse) => {
      const res = await fetch('http://localhost/backend/auth/Login.php', { //changed google to login. lets see what it does
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential })
      })
      const data = await res.json()
      if (data.success) {
        clearAttempts()

        //comment the next feww lines if it doesnt work.line
          localStorage.setItem("role", data.role)
  localStorage.setItem("first_name", data.first_name)

  setMessage("✅ Welcome, " + data.first_name + "!")

  // Redirect by role
  if (data.role === "admin") {
    navigate("/admin")
  }
  else if (data.role === "teacher") {
    navigate("/teacher")
  }
  else {
    navigate("/dashboard")
  }


        localStorage.setItem('authToken', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        setMessage('✅ Welcome, ' + data.user.name + '!')
      } else {
        setMessage('❌ Google sign in failed.')
      }
    }}
    onError={() => setMessage('❌ Google sign in failed.')}
  />
</GoogleOAuthProvider>
              
            
            </div>

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div>
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="email"
                  className={fieldClass('email')}
                />
                {/* Show email error only after field has been touched */}
                {errors.email && touched.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="current-password"
                    className={fieldClass('password') + ' pr-16'}
                  />
                  {/* Toggle to reveal/hide password characters */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700"
                    tabIndex={-1}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {/* Show password error only after field has been touched */}
                {errors.password && touched.password && (
                  <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                )}
              </div>

              <div className="text-sm text-gray-500 hover:text-indigo-600 cursor-pointer">
                Forgot password?
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              {message && (
                <p className={`text-sm text-center mt-2 ${message.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>
                  {message}
                </p>
              )}
            </form>
          </div>

          {/* RIGHT SIDE */}
          <div className="hidden md:flex bg-indigo-50 items-center justify-center p-10 relative">
            <img
              src="/exam_img.png"
              alt="Exam Illustration"
              className="w-full max-w-md"
            />
            <Link to="/signup" className="absolute top-6 right-6 px-5 py-2 border rounded-full text-sm font-medium hover:bg-indigo-100 transition cursor-pointer">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

export default Login