import React, { useState, useEffect } from 'react'
import { Icon } from './Icons'

// ── Onboarding Component ───────────────────────────────────────
export function Onboarding({ role }) {
  const [step, setStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const isComplete = localStorage.getItem('onboarding_complete')
    if (!isComplete) {
      setTimeout(() => setIsVisible(true), 1000)
    }
  }, [])

  const steps = {
    student: [
      {
        title: "Welcome to ExamSphere!",
        body: "Your secure hub for online examinations. Let's show you around your new student dashboard.",
        icon: Icon.ExamSphere
      },
      {
        title: "Available Exams",
        body: "Check the 'Available' section to join live exams. Remember to have your webcam ready!",
        icon: Icon.Exam
      },
      {
        title: "Stay Proctored",
        body: "Our AI monitors fullscreen and face presence. Switching tabs or looking away triggers violations.",
        icon: Icon.Help
      }
    ],
    teacher: [
      {
        title: "Hello, Instructor!",
        body: "Easily build and manage secure exams. You can edit published exams and monitor student integrity.",
        icon: Icon.TeacherRole
      },
      {
        title: "Instant Analytics",
        body: "Review scores, proctoring photos, and violation logs immediately after student submission.",
        icon: Icon.Results
      }
    ],
    admin: [
      {
        title: "Administrator Access",
        body: "Complete oversight of the ExamSphere ecosystem. Manage all users, exams, and platform security.",
        icon: Icon.Settings
      }
    ]
  }[role] || []

  const handleNext = () => {
    if (step < steps.length - 1) setStep(step + 1)
    else handleClose()
  }

  const handleClose = () => {
    setIsVisible(false)
    localStorage.setItem('onboarding_complete', 'true')
  }

  if (!isVisible || steps.length === 0) return null

  const current = steps[step]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <div className="es-animate-pop" style={{
        width: 420, padding: 40, textAlign: 'center', position: 'relative',
        background: '#ffffff', borderRadius: 24, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: 24, background: 'var(--accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', color: 'white', boxShadow: '0 10px 20px rgba(29, 78, 216, 0.2)'
        }}>
          <current.icon style={{ width: 40, height: 40 }} />
        </div>
        
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 12, fontFamily: "'Outfit', sans-serif" }}>
          {current.title}
        </h2>
        <p style={{ fontSize: 15, color: '#475569', lineHeight: 1.6, marginBottom: 32 }}>
          {current.body}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {steps.map((_, i) => (
              <div key={i} style={{
                width: i === step ? 24 : 8, height: 8, borderRadius: 4,
                background: i === step ? 'var(--accent)' : '#e2e8f0',
                transition: 'all 0.3s'
              }} />
            ))}
          </div>
          <button onClick={handleNext} className="es-btn-start" style={{ padding: '12px 28px', borderRadius: 12, fontSize: 14 }}>
            {step === steps.length - 1 ? "Finish" : "Next →"}
          </button>
        </div>

        <button onClick={handleClose} style={{
          position: 'absolute', top: 20, right: 20, background: '#f1f5f9', border: 'none',
          width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#64748b', cursor: 'pointer'
        }}>
          <Icon.Close style={{ width: 14, height: 14 }} />
        </button>
      </div>
    </div>
  )
}

// ── Help Bot Component ─────────────────────────────────────────
export function HelpBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [showTopics, setShowTopics] = useState(true)
  const [chat, setChat] = useState([
    { role: 'bot', text: "Welcome! I'm the ExamSphere Assistant. How can I guide you today?" }
  ])

  const supportOptions = [
    { q: "Starting an Exam", a: "Head to 'Available Exams', enter the exam password, and click 'Join'. Be sure to allow camera access for proctoring!" },
    { q: "What are Violations?", a: "To ensure fairness, we log violations for: switching tabs, leaving fullscreen, or if your face isn't visible." },
    { q: "Viewing My Results", a: "Go to 'My Results' to see your scores. Teachers and Admins can also review your proctoring logs." },
    { q: "Editing an Exam", a: "Instructors can edit any exam (questions, duration, password) via the 'Manage Exams' tab at any time." },
    { q: "Account Help", a: "You can update your name, email, and password in the 'Profile' section of your dashboard." }
  ]

  const handleAsk = (item) => {
    setChat(prev => [...prev, { role: 'user', text: item.q }, { role: 'bot', text: item.a }])
    setShowTopics(false) // Hide topics to show response
    // Auto-scroll logic
    setTimeout(() => {
      const feed = document.getElementById('es-chat-feed')
      if (feed) feed.scrollTop = feed.scrollHeight
    }, 50)
  }

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9000, fontFamily: "'DM Sans', sans-serif" }}>
      {isOpen && (
        <div className="es-animate-fade-up" style={{
          width: 300, height: 440, marginBottom: 15, overflow: 'hidden',
          display: 'flex', flexDirection: 'column', background: '#ffffff',
          borderRadius: 20, boxShadow: '0 12px 40px rgba(0,0,0,0.1)', border: '1px solid rgba(29, 78, 216, 0.1)'
        }}>
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)', padding: '16px 20px', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: -0.2 }}>Support Center</div>
                <div style={{ fontSize: 10, opacity: 0.9, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80' }} />
                  Live
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: 24, height: 26, borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon.Close style={{ width: 12, height: 12 }} />
              </button>
            </div>
          </div>

          {/* Chat Feed */}
          <div id="es-chat-feed" style={{ flex: 1, padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, background: '#fcfdfe' }}>
            {chat.map((msg, i) => (
              <div key={i} className="es-animate-pop" style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                padding: '10px 14px',
                borderRadius: msg.role === 'user' ? '18px 18px 2px 18px' : '2px 18px 18px 18px',
                background: msg.role === 'user' ? '#1d4ed8' : '#eef2ff',
                color: msg.role === 'user' ? '#ffffff' : '#1e3a8a',
                fontSize: 12.5,
                lineHeight: 1.4,
                boxShadow: msg.role === 'user' ? '0 4px 12px rgba(29, 78, 216, 0.15)' : 'none',
                fontWeight: 500,
                border: msg.role === 'user' ? 'none' : '1px solid #e0e7ff'
              }}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Suggestions or Show Topics button */}
          <div style={{ padding: 15, background: '#ffffff', borderTop: '1px solid #f1f5f9' }}>
            {showTopics ? (
              <>
                <div style={{ fontSize: 9, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 10, letterSpacing: 1 }}>Explore Topics</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {supportOptions.map((opt, i) => (
                    <button 
                      key={i} 
                      onClick={() => handleAsk(opt)} 
                      style={{
                        padding: '10px 14px', borderRadius: 12, border: '1px solid #eef2ff',
                        background: '#f8faff', fontSize: 11.5, color: '#475569', cursor: 'pointer',
                        textAlign: 'left', transition: 'all 0.2s', fontWeight: 600,
                        width: '100%'
                      }}
                    >
                      {opt.q}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <button 
                onClick={() => setShowTopics(true)}
                style={{
                  width: '100%', padding: '10px', borderRadius: 12, border: '1px solid var(--accent)',
                  color: 'var(--accent)', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  background: 'rgba(29, 78, 216, 0.05)'
                }}
              >
                Ask another question
              </button>
            )}
          </div>
        </div>
      )}

      {/* Button - Refined Light Aesthetic */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="es-pulse-glow"
        style={{
          width: 56, height: 56, borderRadius: '18px', 
          background: '#ffffff', // Light background
          border: '1.5px solid #e2e8f0', 
          color: '#1d4ed8', // Icon color
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', cursor: 'pointer', 
          boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
          transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
      >
        {isOpen ? <Icon.Close style={{ width: 24, height: 24 }} /> : (
          <div style={{
            width: 32, height: 32, borderRadius: '10px',
            background: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
          }}>
            <Icon.Help style={{ width: 20, height: 20 }} />
          </div>
        )}
      </button>
    </div>
  )
}
