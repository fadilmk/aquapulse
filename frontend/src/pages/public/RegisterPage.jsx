import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Phone, User, MapPin, Building2, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatFirebaseAuthError } from '../../utils/authErrors'

export default function RegisterPage() {
  const { registerConsumer, isFirebaseConfigured } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '', email: '', countryCode: '+91', phoneDigits: '',
    location: '', organisation: '', password: '', confirmPassword: '', consent: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'phoneDigits') {
      const digits = value.replace(/\D/g, '').slice(0, 10)
      setFormData(prev => ({ ...prev, phoneDigits: digits }))
      return
    }
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!formData.consent) { setError('Please accept the consent checkbox to proceed'); return }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return }
    if (formData.password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (formData.phoneDigits.length !== 10) { setError('Please enter a valid 10-digit phone number'); return }

    setLoading(true)
    try {
      if (isFirebaseConfigured) {
        await registerConsumer(formData, formData.password)
        navigate('/account-status')
      } else {
        alert('Firebase not configured. Demo mode active.')
        navigate('/account-status')
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError(formatFirebaseAuthError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-abyssal-950 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.3)]">
            <span className="text-slate-950 font-bold">AP</span>
          </div>
          <span className="text-2xl font-extrabold text-slate-50">AquaPulse</span>
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold mb-2 text-slate-50">Consumer Sign Up</h1>
          <p className="text-slate-400 mb-6 text-sm">Register to monitor your private water source. <span className="text-sky-400 font-semibold">Consumers only</span> — approval required.</p>

          {!isFirebaseConfigured && (
            <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300">⚠️ Firebase not configured. Demo mode active.</div>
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
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Full Name *</label>
              <div className="relative"><User size={18} className="absolute left-3 top-3 text-slate-400" /><input type="text" name="fullName" autoComplete="off" value={formData.fullName} onChange={handleChange} placeholder="Your full name" className="w-full pl-10 pr-4 py-2 text-sm" required /></div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address *</label>
              <div className="relative"><Mail size={18} className="absolute left-3 top-3 text-slate-400" /><input type="email" name="email" autoComplete="off" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="w-full pl-10 pr-4 py-2 text-sm" required /></div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Phone Number *</label>
              <div className="flex gap-2">
                <div className="relative w-28 flex-shrink-0">
                  <Phone size={16} className="absolute left-2.5 top-3 text-slate-400" />
                  <input type="text" name="countryCode" autoComplete="off" value={formData.countryCode} onChange={handleChange} placeholder="+91" className="w-full pl-8 pr-2 py-2 text-sm text-center" />
                </div>
                <input type="tel" name="phoneDigits" autoComplete="off" inputMode="numeric" maxLength={10} value={formData.phoneDigits} onChange={handleChange} placeholder="10-digit number" className="flex-1 px-4 py-2 text-sm" required />
              </div>
              <p className="text-xs text-slate-500 mt-1">Enter 10 digits (country code {formData.countryCode} applied automatically)</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Location</label>
                <div className="relative"><MapPin size={18} className="absolute left-3 top-3 text-slate-400" /><input type="text" name="location" autoComplete="off" value={formData.location} onChange={handleChange} placeholder="Wayanad" className="w-full pl-10 pr-3 py-2 text-sm" /></div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Organisation</label>
                <div className="relative"><Building2 size={18} className="absolute left-3 top-3 text-slate-400" /><input type="text" name="organisation" autoComplete="off" value={formData.organisation} onChange={handleChange} placeholder="Optional" className="w-full pl-10 pr-3 py-2 text-sm" /></div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Password *</label>
              <div className="relative"><Lock size={18} className="absolute left-3 top-3 text-slate-400" /><input type="password" name="password" autoComplete="new-password" value={formData.password} onChange={handleChange} placeholder="••••••••" className="w-full pl-10 pr-4 py-2 text-sm" required /></div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Confirm Password *</label>
              <div className="relative"><Lock size={18} className="absolute left-3 top-3 text-slate-400" /><input type="password" name="confirmPassword" autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" className="w-full pl-10 pr-4 py-2 text-sm" required /></div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" name="consent" checked={formData.consent} onChange={handleChange} className="w-4 h-4 bg-slate-800 border border-slate-700 rounded checked:bg-sky-600 mt-1" required />
                <span className="text-xs text-slate-300 leading-relaxed">I understand my account will be in <span className="font-semibold text-amber-400">PENDING APPROVAL</span> status until an Administrator approves it.</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2 py-3 mt-4 text-sm font-semibold">
              {loading ? 'Creating Account...' : 'Create Consumer Account'}
              <CheckCircle size={18} />
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Already registered? <Link to="/login" className="text-sky-400 hover:text-sky-300 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
