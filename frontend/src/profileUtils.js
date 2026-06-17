const STORAGE_KEY = 'profile_picture_url'
const ONBOARDING_KEY = 'onboarding_complete'

export function getProfilePictureUrl() {
  return localStorage.getItem(STORAGE_KEY) || ''
}

export function setProfilePictureUrl(url) {
  if (url) localStorage.setItem(STORAGE_KEY, url)
  else localStorage.removeItem(STORAGE_KEY)
}

export function clearSessionPreservingOnboarding() {
  const onboardingStatus = localStorage.getItem(ONBOARDING_KEY)
  localStorage.clear()
  if (onboardingStatus) localStorage.setItem(ONBOARDING_KEY, onboardingStatus)
}

export const PROFILE_UPLOAD_API = 'http://localhost/ExamSphere/backend/auth/upload_profile_picture.php'
