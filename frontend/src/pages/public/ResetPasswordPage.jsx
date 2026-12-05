import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatFirebaseAuthError } from '../../utils/authErrors'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const { resetPassword, isFirebaseConfigured } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isFirebaseConfigured) {
        await resetPassword(email)
      } else {
        await new Promise((r) => setTimeout(r, 1000))
      }
      setSubmitted(true)
    } catch (err) {
      console.error('Password reset error:', err)
      setError(formatFirebaseAuthError(err))
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-abyssal-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="card p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/50 rounded-full flex items-center justify-center mx-auto">
              <Mail className="text-emerald-400" size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold mb-2 text-slate-50">Check Your Email</h1>
              <p className="text-slate-400 text-sm">
                We've sent password reset instructions to <span className="text-sky-400 font-semibold">{email}</span>
              </p>
            </div>
            <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-4 text-xs text-sky-300">
              Didn't receive it? Check your spam folder or{' '}
              <button onClick={() => setSubmitted(false)} className="text-sky-400 hover:text-sky-300 font-semibold underline">
                try again
              </button>
            </div>
            <Link to="/login" className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-sm">
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    )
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
          <h1 className="text-2xl font-bold mb-2 text-slate-50">Reset Password</h1>
          <p className="text-slate-400 mb-6 text-sm">Enter your email to receive reset instructions</p>

          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError('')} className="text-red-400 hover:text-red-300 text-xs font-bold ml-2">✕</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2 py-3 mt-4 text-sm font-semibold">
              {loading ? 'Sending...' : 'Send Reset Link'}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Remember your password? <Link to="/login" className="text-sky-400 hover:text-sky-300 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
