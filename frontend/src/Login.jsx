import React from 'react'
import {FcGoogle} from 'react-icons/fc'
import { Link } from 'react-router-dom'

function Login() {
    return (
        <>
            <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-lg grid md:grid-cols-2 overflow-hidden">
        
        {/* LEFT SIDE */}
        <div className="p-10 md:p-16 flex flex-col justify-center">
          {/* Logo */}
          <h1 className="text-2xl font-bold mb-10">
            <span className="text-indigo-600">Exam</span>Sphere
          </h1>

          <h2 className="text-lg font-semibold text-gray-700 mb-6">
            Login to your account.
          </h2>

          {/* Social Login */}
          <div className="flex items-center gap-4 mb-6">
            <button className="w-10 h-10 flex items-center justify-center rounded-full border hover:bg-gray-100 transition cursor-pointer">
              <FcGoogle />
            </button>
          </div>

          {/* Form */}
          <form className="space-y-5">
            <div>
              <input
                type="email"
                placeholder="Your Email"
                className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <input
                type="password"
                placeholder="Password"
                className="w-full px-4 py-3 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="text-sm text-gray-500 hover:text-indigo-600 cursor-pointer">
              Forgot password?
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-linear-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:opacity-90 transition"
            >
              Login
            </button>
          </form>
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden md:flex bg-indigo-50 items-center justify-center p-10 relative">
          <img
            src="/public/exam_img.png"
            alt="Exam Illustration"
            className="w-full max-w-md"
          />

          {/* Register Button (Top Right) */}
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