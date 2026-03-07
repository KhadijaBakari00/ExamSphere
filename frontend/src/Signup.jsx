import React, { useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { Link } from 'react-router-dom'

function Signup() {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", confirm_password: "" })
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage("")

    if (form.password !== form.confirm_password) {
      setMessage("❌ Passwords do not match")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("http://localhost/exam-api/signup.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setMessage("✅ Account created! You can now log in.")
      } else {
        setMessage("❌ " + data.message)
      }
    } catch (err) {
      setMessage("❌ Could not connect to server.")
    }
    setLoading(false)
  }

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
            <button className="flex items-center justify-center gap-2 w-full border py-3 rounded-lg hover:bg-gray-100 transition">
              <FcGoogle className="text-xl" />
              <span className="text-sm font-medium">Sign up with Google</span>
            </button>
          </div>

          <div className="text-center text-sm text-gray-400 mb-4">OR</div>

          <form className="space-y-5" onSubmit={handleSubmit}>

            {/* First Name + Last Name side by side */}
            <div className="flex gap-3">
              <input
                type="text"
                name="first_name"
                placeholder="First Name"
                onChange={handleChange}
                className="w-1/2 px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                name="last_name"
                placeholder="Last Name"
                onChange={handleChange}
                className="w-1/2 px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <input
              type="password"
              name="confirm_password"
              placeholder="Confirm Password"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

            {message && (
              <p className="text-sm text-center mt-2">{message}</p>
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
