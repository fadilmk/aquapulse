import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldAlert, RefreshCw, LogOut, CheckCircle, XCircle, Clock } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

export default function AccountStatusPage() {
  const { userProfile, status, logout, refreshClaims } = useAuth()
  const navigate = useNavigate()
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await refreshClaims()
      window.location.reload()
    } catch (e) {
      console.error(e)
    } finally {
      setRefreshing(false)
    }
  }

  const handleSignOut = async () => {
    await logout()
    navigate('/login')
  }

  const getStatusDetails = () => {
    switch (status) {
      case 'active':
        return {
          title: 'Account Active',
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          icon: CheckCircle,
          message: 'Your account is fully approved and active.',
        }
      case 'rejected':
        return {
          title: 'Registration Rejected',
          color: 'text-red-400',
          bg: 'bg-red-500/10 border-red-500/30',
          icon: XCircle,
          message: 'Unfortunately, your registration request was not approved by the System Administrator.',
        }
      case 'revoked':
        return {
          title: 'Access Revoked',
          color: 'text-red-400',
          bg: 'bg-red-500/10 border-red-500/30',
          icon: ShieldAlert,
          message: 'Your account access has been revoked by an Administrator.',
        }
      case 'pending':
      default:
        return {
          title: 'Pending Administrator Approval',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10 border-amber-500/30',
          icon: Clock,
          message: 'Your account is currently under review by the System Administrator. Approval typically takes 24–48 hours.',
        }
    }
  }

  const details = getStatusDetails()
  const StatusIcon = details.icon

  return (
    <div className="min-h-screen bg-abyssal-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="card p-8 text-center space-y-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto border ${details.bg}`}>
            <StatusIcon className={details.color} size={32} />
          </div>

          <div>
            <h1 className={`text-2xl font-bold mb-2 ${details.color}`}>{details.title}</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{details.message}</p>
          </div>

          {userProfile && (
            <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5 text-left text-xs space-y-1.5 font-mono">
              <p className="text-slate-400">Name: <span className="text-slate-200">{userProfile.fullName}</span></p>
              <p className="text-slate-400">Email: <span className="text-slate-200">{userProfile.email}</span></p>
              <p className="text-slate-400">Status: <span className={`uppercase font-bold ${details.color}`}>{status || 'pending'}</span></p>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="w-full btn-primary flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Checking Status...' : 'Check Approval Status'}
            </button>

            <button
              onClick={handleSignOut}
              className="w-full btn-secondary flex items-center justify-center gap-2 py-2.5 text-sm"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 text-xs text-slate-500">
            Need urgent assistance? Contact <a href="mailto:support@aquapulse.demo" className="text-sky-400 hover:underline">support@aquapulse.demo</a>
          </div>
        </div>
      </div>
    </div>
  )
}
