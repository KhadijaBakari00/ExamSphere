import React from 'react'
import { FcGoogle } from 'react-icons/fc'
import { Link } from 'react-router-dom'


function Signup() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">
        
        {/* LEFT SIDE */}
        <div className="p-10 md:p-16 flex flex-col justify-center">
          
          {/* Logo */}
          <h1 className="text-2xl font-bold mb-10">
            <span className="text-indigo-600">Exam</span>Sphere
          </h1>

          <h2 className="text-lg font-semibold text-gray-700 mb-6">
            Create your account
          </h2>

          {/* Google Signup */}
          <div className="mb-6">
            <button className="flex items-center justify-center gap-2 w-full border py-3 rounded-lg hover:bg-gray-100 transition">
              <FcGoogle className="text-xl" />
              <span className="text-sm font-medium">
                Sign up with Google
              </span>
            </button>
          </div>

          <div className="text-center text-sm text-gray-400 mb-4">
            OR
          </div>

          {/* Form */}
          <form className="space-y-5">
            
            {/* Full Name */}
            <input
              type="text"
              placeholder="Full Name"
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Email */}
            <input
              type="email"
              placeholder="Email Address"
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Password */}
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Confirm Password */}
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-linear-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition"
            >
              Create Account
            </button>
          </form>

          {/* Login Redirect */}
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