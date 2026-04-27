import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'

function ExamComplete() {
  const navigate    = useNavigate()
  const { examId }  = useParams()

  // Data passed from ExamSession via localStorage
  const score      = parseInt(localStorage.getItem('last_score')      || '0')
  const total      = parseInt(localStorage.getItem('last_total')      || '0')
  const percentage = parseFloat(localStorage.getItem('last_percentage') || '0')
  const examTitle  = localStorage.getItem('last_exam_title') || 'Exam'
  const firstName  = localStorage.getItem('first_name')      || 'Student'
  const studentNum = localStorage.getItem('student_number')  || '—'

  // Grade label and color based on percentage
  const getGrade = (pct) => {
    if (pct >= 90) return { label: 'A',  color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200', message: 'Outstanding work!' }
    if (pct >= 80) return { label: 'B',  color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200',  message: 'Great job!' }
    if (pct >= 70) return { label: 'C',  color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200',message: 'Good effort!' }
    if (pct >= 60) return { label: 'D',  color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200',message: 'Keep practicing.' }
    return           { label: 'F',  color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200',   message: 'Don\'t give up.' }
  }

  const grade = getGrade(percentage)

  // Clean up exam-specific localStorage keys after reading
  React.useEffect(() => {
    return () => {
      localStorage.removeItem('submission_id')
      localStorage.removeItem('last_score')
      localStorage.removeItem('last_total')
      localStorage.removeItem('last_percentage')
      localStorage.removeItem('last_exam_title')
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>

      <div className="w-full max-w-md space-y-4">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">E</span>
          </div>
          <span className="font-bold text-lg text-gray-800">
            Exam<span className="text-blue-600">Sphere</span>
          </span>
        </div>

        {/* Main result card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Header */}
          <div className="bg-[#0f172a] px-8 py-6 text-center">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">
                {percentage >= 60 ? '🎉' : '📝'}
              </span>
            </div>
            <h1 className="text-white font-bold text-xl mb-1">Exam Submitted</h1>
            <p className="text-slate-400 text-sm">{examTitle}</p>
          </div>

          <div className="px-8 py-6 space-y-5">

            {/* Score display */}
            <div className={`rounded-2xl border-2 p-6 text-center ${grade.bg} ${grade.border}`}>
              <div className={`text-6xl font-black mb-1 ${grade.color}`}>
                {percentage.toFixed(0)}%
              </div>
              <div className={`text-2xl font-bold mb-1 ${grade.color}`}>
                Grade {grade.label}
              </div>
              <p className={`text-sm font-medium ${grade.color}`}>{grade.message}</p>
              <p className="text-gray-500 text-sm mt-2">
                {score} / {total} points
              </p>
            </div>

            {/* Student identity stamp */}
            <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Submission Details
              </p>
              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span className="text-gray-400">Student</span>
                  <span className="font-semibold">{firstName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Student No.</span>
                  <span className="font-semibold font-mono">{studentNum}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Submitted</span>
                  <span className="font-semibold">
                    {new Date().toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Exam</span>
                  <span className="font-semibold">{examTitle}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <button
              onClick={() => navigate('/student/dashboard')}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition"
            >
              Back to Dashboard
            </button>

          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400">
          Your results have been recorded and sent to your teacher.
        </p>
      </div>
    </div>
  )
}

export default ExamComplete
