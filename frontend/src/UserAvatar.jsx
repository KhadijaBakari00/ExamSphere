import { getProfilePictureUrl } from './profileUtils'

export default function UserAvatar({ src, name, className = 'es-user-avatar', style }) {
  const url = src || getProfilePictureUrl()
  const initial = ((name || localStorage.getItem('first_name') || '?')[0] || '?').toUpperCase()

  return (
    <div className={className} style={style}>
      {url ? <img src={url} alt="" /> : initial}
    </div>
  )
}
