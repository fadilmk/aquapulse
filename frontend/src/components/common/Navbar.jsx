import { Menu, Bell, LogOut, Settings, Check } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import { db, isFirebaseConfigured } from '../../services/firebase'

export default function Navbar({ onMenuClick, role, userProfile, currentUser }) {
  const [showProfile, setShowProfile] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [readIds, setReadIds] = useState([])
  const [livePendingReqs, setLivePendingReqs] = useState([])
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()
  const bellRef = useRef(null)
  const profileRef = useRef(null)

  const isDemo = location.pathname.startsWith('/demo')
  const basePrefix = isDemo ? `/demo/${role}` : `/${role}`

  useEffect(() => {
    if (!isFirebaseConfigured || !db || role !== 'admin' || isDemo) return
    const unsub = onSnapshot(collection(db, 'consumerRegistrationRequests'), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => !r.status || r.status === 'pending')
      setLivePendingReqs(list)
    }, (err) => console.error('Navbar reqs err:', err))
    return () => unsub()
  }, [role, isDemo])

  const staticNotifications = role === 'consumer' ? [
    { id: 'n1', type: 'success', title: 'AP-WYD-006 Private Well', message: 'All parameters within safe thresholds', time: '2 min ago' },
    { id: 'n2', type: 'info', title: 'AP-WYD-006 Private Well', message: 'Device synchronized successfully', time: '1 hr ago' },
  ] : [
    { id: 'n1', type: 'danger', title: 'AP-WYD-005 Periya Ghat Offline', message: 'Device has not reported for 60 min', time: '3 min ago' },
    { id: 'n2', type: 'warning', title: 'AP-WYD-003 Panamaram Turbidity Warning', message: 'Turbidity 5.8 NTU exceeds 5.0 NTU threshold', time: '12 min ago' },
  ]

  const dynamicReqNotifications = role === 'admin' ? livePendingReqs.map(r => ({
    id: `req_${r.id || r.uid}`,
    type: 'warning',
    title: `New Consumer Registration`,
    message: `${r.fullName || 'Applicant'} (${r.email}) pending approval`,
    time: 'Just now',
    link: `${basePrefix}/consumers`,
  })) : []

  const notifications = [...dynamicReqNotifications, ...staticNotifications]
  const hasUnread = notifications.some((n) => !readIds.includes(n.id))

  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setIsNotificationsOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSettings = () => { setShowProfile(false); navigate(`${basePrefix}/settings`) }
  const handleLogout = () => { setShowProfile(false); logout(); navigate('/') }
  const markAllRead = () => setReadIds(notifications.map((n) => n.id))
  const viewAllAlerts = () => { setIsNotificationsOpen(false); navigate(`${basePrefix}/alerts`) }
  const dotColor = (t) => t === 'danger' ? 'bg-wqi-poor' : t === 'warning' ? 'bg-wqi-fair' : t === 'success' ? 'bg-wqi-excellent' : 'bg-cyan-400'

  const displayName = userProfile?.fullName || currentUser?.displayName || currentUser?.email || 'User'
  const displayRole = role === 'admin' ? 'Administrator' : role === 'authority' ? 'Water Authority' : 'Consumer'

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="p-2 hover:bg-navy-800 rounded-lg transition-colors lg:hidden">
            <Menu size={20} className="text-cyan-400" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-teal-400 rounded-lg flex items-center justify-center">
              <span className="text-navy-950 font-bold text-sm">AP</span>
            </div>
            <span className="font-bold text-cyan-400 hidden sm:inline">AquaPulse</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setShowProfile(false) }}
              className="p-2 hover:bg-navy-800 rounded-lg transition-colors relative"
              aria-label="Notifications"
            >
              <Bell size={20} className="text-cyan-400" />
              {hasUnread && <span className="absolute top-1 right-1 w-2 h-2 bg-wqi-poor rounded-full"></span>}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-950/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl z-[9999] rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/50">
                  <h3 className="font-bold text-sky-400 text-sm">Notifications</h3>
                  <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300">
                    <Check size={14} /> Mark all as read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        setIsNotificationsOpen(false)
                        navigate(n.link || `${basePrefix}/alerts`)
                      }}
                      className={`flex gap-3 px-4 py-3 hover:bg-slate-900/80 cursor-pointer transition-colors ${readIds.includes(n.id) ? 'opacity-60' : ''}`}
                    >
                      <span className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor(n.type)}`}></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-200 truncate">{n.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                        <p className="text-xs text-slate-500 mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={viewAllAlerts} className="w-full px-4 py-3 text-sm font-medium text-sky-400 hover:bg-slate-900/80 rounded-b-xl border-t border-slate-800 bg-slate-900/30">
                  View all alerts →
                </button>
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setShowProfile(!showProfile); setIsNotificationsOpen(false) }}
              className="p-2 hover:bg-navy-800 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-400 rounded-lg"></div>
            </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-800/90 backdrop-blur-md border border-white/10 shadow-card py-2 z-50">
              <div className="px-4 py-2 border-b border-white/10">
                <p className="text-xs text-slate-400 font-semibold">{displayRole}</p>
                <p className="text-sm text-slate-100 font-medium truncate">{displayName}</p>
              </div>
              <button onClick={handleSettings} className="w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-700 text-sm">
                <Settings size={16} /> Settings
              </button>
              <hr className="border-white/10 my-2" />
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-700 text-sm text-red-400">
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </nav>
  )
}
