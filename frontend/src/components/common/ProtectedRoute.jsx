import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute({ children, requiredRole }) {
  const { currentUser, role, status, loading, isFirebaseConfigured } = useAuth()
  const location = useLocation()

  // If Firebase is not configured or in demo mode with demo role, allow access
  if (!isFirebaseConfigured || location.pathname.startsWith('/demo/')) {
    return children
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-abyssal-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 font-medium">Verifying authorization...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // If status is not active (pending, rejected, revoked), redirect to /account-status
  if (status && status !== 'active') {
    return <Navigate to="/account-status" replace />
  }

  // If required role doesn't match
  if (requiredRole && role !== requiredRole) {
    const roleHome = role === 'admin' ? '/admin' : role === 'authority' ? '/authority' : '/consumer'
    return <Navigate to={roleHome} replace />
  }

  return children
}
