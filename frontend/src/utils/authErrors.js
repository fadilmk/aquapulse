export function formatFirebaseAuthError(error) {
  if (!error) return 'An unexpected error occurred. Please try again.'

  const code = error.code || ''
  const message = error.message || ''

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email already exists. Please sign in or use a different email address.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.'
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.'
    case 'permission-denied':
      return 'Permission denied. Please contact an administrator.'
    default:
      if (message) {
        // Strip Firebase: prefix and (auth/...) codes
        let clean = message.replace(/^Firebase:\s*/i, '')
        clean = clean.replace(/\s*\(auth\/[^)]+\)\.?\s*$/i, '')
        return clean || 'An unexpected error occurred. Please try again.'
      }
      return 'An unexpected error occurred. Please try again.'
  }
}
