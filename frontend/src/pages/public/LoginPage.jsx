import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatFirebaseAuthError } from '../../utils/authErrors'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { login, demoLogin, isFirebaseConfigured } = useAuth()

  const from = location.state?.from?.pathname || null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isFirebaseConfigured) {
        const res = await login(email, password)
        if (res.status && res.status !== 'active') {
          navigate('/account-status')
        } else {
          const target = from || (res.role === 'admin' ? '/admin' : res.role === 'authority' ? '/authority' : '/consumer')
          navigate(target)
        }
      } else {
        alert('Firebase not configured. Use the demo buttons below to test dashboards.')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError(formatFirebaseAuthError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = (role) => {
    demoLogin(role)
    navigate(`/demo/${role}`)
  }

  return (
    <div className="min-h-screen bg-abyssal-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.3)]">
            <span className="text-slate-950 font-bold">AP</span>
          </div>
          <span className="text-2xl font-extrabold text-slate-50">AquaPulse</span>
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold mb-2 text-slate-50">Welcome Back</h1>
          <p className="text-slate-400 mb-6 text-sm">Sign in to your AquaPulse account</p>

          {!isFirebaseConfigured && (
            <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300">
              ⚠️ Firebase not configured. Use demo buttons below or configure .env.local.
            </div>
          )}

          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError('')} className="text-red-400 hover:text-red-300 text-xs font-bold ml-2">✕</button>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                <input type="email" name="login_email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full pl-10 pr-4 py-2 text-sm" required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
                <input type="password" name="login_pass" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-10 pr-4 py-2 text-sm" required />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 bg-slate-800 border border-slate-700 rounded checked:bg-sky-600" />
                <span className="text-slate-400">Remember me</span>
              </label>
              <Link to="/reset-password" className="text-sky-400 hover:text-sky-300 font-medium">Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2 py-3 mt-4 text-sm font-semibold">
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
            <div className="relative flex justify-center text-xs"><span className="px-2 bg-slate-900 text-slate-400">Or explore with demo mode</span></div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            {[
              { role: 'admin', label: 'Admin' },
              { role: 'authority', label: 'Authority' },
              { role: 'consumer', label: 'Consumer' },
            ].map((btn) => (
              <button key={btn.role} onClick={() => handleDemoLogin(btn.role)} className="btn-outline text-xs py-2 font-medium">
                {btn.label} Demo
              </button>
            ))}
          </div>

          <p className="text-center text-slate-400 text-sm">
            Don't have an account? <Link to="/register" className="text-sky-400 hover:text-sky-300 font-semibold">Sign up</Link>
          </p>
        </div>

        <div className="mt-6 p-4 bg-slate-900/60 border border-white/10 rounded-xl text-center text-xs text-slate-400 space-y-1">
          <p className="text-slate-300 font-semibold">Governance Notice</p>
          <p>• Consumers: Register for access (subject to Admin approval).</p>
          <p>• Water Authorities: Log in using credentials issued by Admin.</p>
        </div>
      </div>
    </div>
  )
}
