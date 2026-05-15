import { useRef, useState, useEffect } from 'react'
import { PROFILE_UPLOAD_API, setProfilePictureUrl } from './profileUtils'

export default function ProfilePictureUpload({
  role,
  userId,
  currentUrl = '',
  initials = '?',
  size = 72,
  onUploaded,
}) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(currentUrl)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  useEffect(() => {
    setPreview(currentUrl || '')
  }, [currentUrl])

  const handleFile = (file) => {
    if (!file) return
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setMessage('Use a JPEG, PNG, or WebP image.')
      setMessageType('error')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage('Image must be 2 MB or smaller.')
      setMessageType('error')
      return
    }

    setMessage('')
    setUploading(true)

    const reader = new FileReader()
    reader.onload = async () => {
      const image = reader.result
      setPreview(typeof image === 'string' ? image : '')

      try {
        const res = await fetch(PROFILE_UPLOAD_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, user_id: Number(userId), image }),
        })
        const data = await res.json()
        if (data.success && data.profile_picture_url) {
          setProfilePictureUrl(data.profile_picture_url)
          setPreview(data.profile_picture_url)
          setMessage('Profile picture updated.')
          setMessageType('success')
          onUploaded?.(data.profile_picture_url)
        } else {
          setPreview(currentUrl)
          setMessage(data.message || 'Upload failed.')
          setMessageType('error')
        }
      } catch {
        setPreview(currentUrl)
        setMessage('Could not connect to server.')
        setMessageType('error')
      }

      setUploading(false)
    }
    reader.onerror = () => {
      setUploading(false)
      setMessage('Could not read image file.')
      setMessageType('error')
    }
    reader.readAsDataURL(file)
  }

  const handleRemove = async () => {
    if (!preview) return
    if (!window.confirm('Remove your profile picture?')) return

    setMessage('')
    setUploading(true)
    try {
      const res = await fetch(PROFILE_UPLOAD_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, user_id: Number(userId), action: 'delete' }),
      })
      const data = await res.json()
      if (data.success) {
        setProfilePictureUrl('')
        setPreview('')
        setMessage('Profile picture removed.')
        setMessageType('success')
        onUploaded?.('')
      } else {
        setMessage(data.message || 'Could not remove photo.')
        setMessageType('error')
      }
    } catch {
      setMessage('Could not connect to server.')
      setMessageType('error')
    }
    setUploading(false)
  }

  const circleStyle = {
    width: size,
    height: size,
    borderRadius: '50%',
    background: 'var(--accent)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: Math.round(size * 0.36),
    fontWeight: 700,
    fontFamily: "'Outfit', sans-serif",
    overflow: 'hidden',
    boxShadow: '0 4px 14px rgba(29,78,216,0.2)',
  }

  const btnStyle = {
    fontSize: 12.5,
    fontWeight: 600,
    padding: '6px 14px',
    borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-sub)',
    cursor: uploading ? 'not-allowed' : 'pointer',
    opacity: uploading ? 0.6 : 1,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ position: 'relative' }}>
        <div style={circleStyle}>
          {preview ? (
            <img
              src={preview}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            initials
          )}
        </div>
        {uploading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            Please wait…
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          style={btnStyle}
        >
          {preview ? 'Change photo' : 'Upload photo'}
        </button>

        {preview && (
          <button
            type="button"
            disabled={uploading}
            onClick={handleRemove}
            style={{
              ...btnStyle,
              borderColor: '#fca5a5',
              color: '#ef4444',
            }}
          >
            Remove photo
          </button>
        )}
      </div>

      {message && (
        <p
          style={{
            fontSize: 12,
            margin: 0,
            color: messageType === 'success' ? '#10b981' : '#ef4444',
            textAlign: 'center',
            maxWidth: 220,
          }}
        >
          {message}
        </p>
      )}
    </div>
  )
}
