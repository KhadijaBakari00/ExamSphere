const STORAGE_KEY = 'profile_picture_url'

export function getProfilePictureUrl() {
  return localStorage.getItem(STORAGE_KEY) || ''
}

export function setProfilePictureUrl(url) {
  if (url) localStorage.setItem(STORAGE_KEY, url)
  else localStorage.removeItem(STORAGE_KEY)
}

export const PROFILE_UPLOAD_API = 'http://localhost/ExamSphere/backend/auth/upload_profile_picture.php'
