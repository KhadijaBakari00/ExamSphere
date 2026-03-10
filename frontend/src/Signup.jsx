import React, { useState, useRef } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { Link } from 'react-router-dom'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'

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

function Signup() {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", confirm_password: "" })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  // Ref to prevent stale state updates from overlapping submits
  const submitRef = useRef(0)

  // Run all field validations and return an errors object
  const validate = (fields = form) => {
    const errs = {}
    // First name: required
    if (!fields.first_name) errs.first_name = 'First name is required.'
    // Last name: required
    if (!fields.last_name) errs.last_name = 'Last name is required.'
    // Email: required + format check
    if (!fields.email) errs.email = 'Email is required.'
    else if (!validateEmail(fields.email)) errs.email = 'Enter a valid email address.'
    // Password: required + strength rules
    if (!fields.password) errs.password = 'Password is required.'
    else { const e = validatePassword(fields.password); if (e) errs.password = e }
    // Confirm password: required + must match password
    if (!fields.confirm_password) errs.confirm_password = 'Please confirm your password.'
    else if (fields.password !== fields.confirm_password) errs.confirm_password = 'Passwords do not match.'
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
    setMessage("")

    // Mark all fields touched so all errors surface on submit
    setTouched({ first_name: true, last_name: true, email: true, password: true, confirm_password: true })

    // Block submission if client-side validation fails
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    // Increment submit counter to detect and discard stale requests
    submitRef.current += 1
    const thisSubmit = submitRef.current
    setLoading(true)

    try {
      const res = await fetch("http://localhost/exam-api/signup.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Normalize email to lowercase to avoid case-sensitive mismatches
        body: JSON.stringify({ ...form, email: form.email.toLowerCase() }),
      })

      // Discard response if a newer submit has since been triggered
      if (thisSubmit !== submitRef.current) return

      const data = await res.json()
      if (data.success) {
        setMessage("✅ Account created! You can now log in.")
      } else {
        setMessage("❌ " + data.message)
      }
    } catch (err) {
      setMessage("❌ Could not connect to server.")
    }

    if (thisSubmit === submitRef.current) setLoading(false)
  }

  // Apply red ring styling to a field if it has an error and has been touched
  const fieldClass = (name) =>
    `w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 transition ${
      errors[name] && touched[name] ? 'ring-2 ring-red-400 focus:ring-red-400' : 'focus:ring-indigo-500'
    }`

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">

        {/* LEFT SIDE */}
        <div className="p-10 md:p-16 flex flex-col justify-center">

          <h1 className="text-2xl font-bold mb-10">
            <span className="text-indigo-600">Exam</span>Sphere
          </h1>

          <h2 className="text-lg font-semibold text-gray-700 mb-6">
            Create your account
          </h2>

          <div className="mb-6">
            
              <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
  <GoogleLogin
    onSuccess={async (credentialResponse) => {
      const res = await fetch('http://localhost/backend/auth/google.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential })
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

          <div className="text-center text-sm text-gray-400 mb-4">OR</div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>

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
                {/* Show first name error only after field has been touched */}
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
                {/* Show last name error only after field has been touched */}
                {errors.last_name && touched.last_name && (
                  <p className="text-xs text-red-500 mt-1">{errors.last_name}</p>
                )}
              </div>
            </div>

            <div>
              <input
                type="email"
                name="email"
                placeholder="Email Address"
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

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('password') + ' pr-16'}
              />
              {/* Toggle to reveal/hide password characters */}
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-3.5 text-xs text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
              {/* Show password error only after field has been touched */}
              {errors.password && touched.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirm_password"
                placeholder="Confirm Password"
                value={form.confirm_password}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="new-password"
                className={fieldClass('confirm_password') + ' pr-16'}
              />
              {/* Toggle to reveal/hide confirm password characters */}
              <button
                type="button"
                onClick={() => setShowConfirm(v => !v)}
                className="absolute right-3 top-3.5 text-xs text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
              {/* Show confirm password error only after field has been touched */}
              {errors.confirm_password && touched.confirm_password && (
                <p className="text-xs text-red-500 mt-1">{errors.confirm_password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            {message && (
              <p className={`text-sm text-center mt-2 ${message.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>
                {message}
              </p>
            )}
          </form>

          <p className="text-sm text-gray-500 mt-6 text-center">
            Already have an account?
            <Link to="/login" className="text-indigo-600 cursor-pointer ml-1">
              Login
            </Link>
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex bg-indigo-50 items-center justify-center p-10 relative">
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