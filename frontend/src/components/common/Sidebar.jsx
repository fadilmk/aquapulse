import { BarChart3, LogOut, X, TrendingUp, AlertCircle, FileText } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'

export default function Sidebar({ isOpen, onClose, userRole }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const isDemo = location.pathname.startsWith('/demo')
  const basePrefix = isDemo ? `/demo/${userRole}` : `/${userRole}`

  const navigationItems = {
    admin: [
      { label: 'Overview', path: `${basePrefix}`, icon: BarChart3 },
      { label: 'Stations & Map', path: `${basePrefix}/stations`, icon: FileText },
      { label: 'Authority Accounts', path: `${basePrefix}/authorities`, icon: FileText },
      { label: 'Consumer Approvals', path: `${basePrefix}/consumers`, icon: TrendingUp },
      { label: 'Alerts & Thresholds', path: `${basePrefix}/alerts`, icon: AlertCircle },
      { label: 'Audit Logs', path: `${basePrefix}/logs`, icon: FileText },
      { label: 'Settings', path: `${basePrefix}/settings`, icon: AlertCircle },
    ],
    authority: [
      { label: 'Network Overview', path: `${basePrefix}`, icon: BarChart3 },
      { label: 'Live WQI Map', path: `${basePrefix}/map`, icon: FileText },
      { label: 'Historical Analytics', path: `${basePrefix}/analytics`, icon: TrendingUp },
      { label: 'Alerts', path: `${basePrefix}/alerts`, icon: AlertCircle },
      { label: 'Water Quality Reports', path: `${basePrefix}/reports`, icon: FileText },
      { label: 'Settings', path: `${basePrefix}/settings`, icon: AlertCircle },
    ],
    consumer: [
      { label: 'My Water Quality', path: `${basePrefix}`, icon: BarChart3 },
      { label: 'Historical Trends', path: `${basePrefix}/trends`, icon: TrendingUp },
      { label: 'My Alerts', path: `${basePrefix}/alerts`, icon: AlertCircle },
      { label: 'Settings', path: `${basePrefix}/settings`, icon: AlertCircle },
    ],
  }

  const items = navigationItems[userRole] || []
  const roleLabel = userRole === 'admin' ? 'Administrator' : userRole === 'authority' ? 'Water Authority' : 'Consumer'

  const handleLogout = async () => {
    try { await logout() } catch (e) { console.error(e) }
    navigate('/')
  }

  return (
    <>
      {isOpen && (<div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose}></div>)}

      <div className={`sidebar transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 z-40`}>
        <div className="p-6 flex items-center justify-between lg:justify-start">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-100">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(14,165,233,0.3)]">
              <span className="text-slate-950 font-extrabold text-sm">AP</span>
            </div>
            AquaPulse
          </Link>
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-slate-800 rounded">
            <X size={20} className="text-sky-400" />
          </button>
        </div>

        <div className="mt-2 px-4 py-2 bg-slate-800/50 border-l-4 border-sky-500 ml-4 mr-4 rounded-r-lg">
          <p className="text-xs text-slate-300 font-semibold uppercase tracking-wider">{roleLabel}</p>
        </div>

        <nav className="mt-6 space-y-1.5 px-3">
          {items.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path || (item.path !== basePrefix && location.pathname.startsWith(item.path))
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`relative flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive ? 'text-sky-400 bg-sky-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute left-0 top-2 bottom-2 w-1 bg-sky-500 rounded-r-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon size={18} className={isActive ? 'text-sky-400' : 'text-slate-400'} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-red-400 hover:bg-slate-800/80 rounded-xl transition-colors text-sm font-medium">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  )
}
