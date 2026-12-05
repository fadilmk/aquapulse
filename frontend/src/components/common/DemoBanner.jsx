import { AlertTriangle, LogOut } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

export default function DemoBanner() {
  const { currentUser, userRole, demoLogin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Hide DemoBanner completely on live authenticated routes
  if (!location.pathname.startsWith('/demo')) {
    return null
  }

  const handleRoleSwitch = (role) => {
    demoLogin(role)
    setTimeout(() => navigate(`/demo/${role}`), 100)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="demo-banner">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-300" />
          <span className="demo-badge">DEMO MODE — Simulated Data Only</span>
          <AlertTriangle size={18} className="text-amber-300" />
        </div>

        <div className="flex items-center gap-2">
          {currentUser ? (
            <>
              <span className="text-sm text-amber-200">
                Logged in as: <span className="font-semibold">{currentUser.name || currentUser.email}</span> ({userRole})
              </span>
              <div className="flex gap-1 ml-2 border-l border-amber-500/30 pl-2">
                {['admin', 'authority', 'consumer'].map((role) => (
                  <button
                    key={role}
                    onClick={() => handleRoleSwitch(role)}
                    className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
                      userRole === role
                        ? 'bg-amber-500/40 text-amber-100 border border-amber-400'
                        : 'bg-transparent text-amber-200 hover:bg-amber-500/20 border border-amber-500/30'
                    }`}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>
              <button
                onClick={handleLogout}
                className="ml-2 p-1 hover:bg-amber-500/20 rounded transition-colors text-amber-200 hover:text-amber-100"
                title="Logout from demo"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <div className="flex gap-1">
              {['admin', 'authority', 'consumer'].map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleSwitch(role)}
                  className="px-3 py-1 text-xs font-semibold bg-amber-500/30 text-amber-100 border border-amber-400 rounded hover:bg-amber-500/40 transition-colors"
                >
                  Demo {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
