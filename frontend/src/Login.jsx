import React, { useState } from 'react'
import { FcGoogle } from 'react-icons/fc'
import { Link } from 'react-router-dom'

function Login() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")
    try {
      const res = await fetch("http://localhost/exam-api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem("student_id", data.student_id)
        localStorage.setItem("first_name", data.first_name)
        setMessage("✅ Welcome, " + data.first_name + "!")
      } else {
        setMessage("❌ " + data.message)
      }
    } catch (err) {
      setMessage("❌ Could not connect to server.")
    }
    setLoading(false)
  }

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
              <button className="w-10 h-10 flex items-center justify-center rounded-full border hover:bg-gray-100 transition cursor-pointer">
                <FcGoogle />
              </button>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="text-sm text-gray-500 hover:text-indigo-600 cursor-pointer">
                Forgot password?
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              {message && (
                <p className="text-sm text-center mt-2">{message}</p>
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
