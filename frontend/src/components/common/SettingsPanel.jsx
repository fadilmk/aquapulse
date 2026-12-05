import { User, Bell, Mail, AlertTriangle, WifiOff, Send, Sliders, Clock } from 'lucide-react'
import { useState } from 'react'

const PROFILES = {
  admin: { name: 'System Administrator', email: 'admin@aquapulse.demo', region: 'All Wayanad Districts' },
  authority: { name: 'Water Authority Officer', email: 'officer@aquapulse.demo', region: 'Kabini River Basin' },
  consumer: { name: 'Public Consumer', email: 'consumer@aquapulse.demo', region: 'Private Well #14 — Mananthavady' },
}

const Toggle = ({ on, onChange }) => (
  <button type="button" onClick={() => onChange(!on)} className={`w-11 h-6 rounded-full flex-shrink-0 transition-colors ${on ? 'bg-cyan-500' : 'bg-navy-600'}`}>
    <span className={`block w-4 h-4 bg-white rounded-full transition-transform mt-1 ${on ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
)

export default function SettingsPanel({ role }) {
  const profile = PROFILES[role] || PROFILES.consumer
  const [prefs, setPrefs] = useState({ email: true, critical: true, offline: true })
  const [weights, setWeights] = useState({ ph: 30, turbidity: 30, tds: 20, ec: 20 })
  const [timeout, setTimeoutMin] = useState(15)
  const roleBadge = role === 'admin' ? 'Administrator' : role === 'authority' ? 'Water Authority' : 'Consumer'
  const setPref = (k, v) => setPrefs((p) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-8">
      <div><h1 className="text-4xl font-bold mb-2">Account & Notification Settings</h1><p className="text-slate-400">Manage your profile and alert preferences</p></div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2"><User size={20} /> Profile Info</h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-gradient-to-br from-teal-400 to-cyan-400 rounded-lg"></div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold text-slate-100">{profile.name}</p>
              <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded text-xs font-semibold">{roleBadge}</span>
            </div>
            <p className="text-sm text-slate-400">{profile.email}</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div><p className="text-slate-400">Email</p><p className="text-slate-200 mt-1">{profile.email}</p></div>
          <div><p className="text-slate-400">Assigned Region / Well</p><p className="text-slate-200 mt-1">{profile.region}</p></div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2"><Bell size={20} /> Notification Preferences</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-navy-700/40 rounded-lg">
            <div className="flex items-center gap-3"><Mail size={18} className="text-cyan-400" /><span className="text-sm text-slate-200">Email Alerts</span></div>
            <Toggle on={prefs.email} onChange={(v) => setPref('email', v)} />
          </div>
          <div className="flex items-center justify-between p-3 bg-navy-700/40 rounded-lg">
            <div className="flex items-center gap-3"><AlertTriangle size={18} className="text-wqi-fair" /><span className="text-sm text-slate-200">Critical WQI Alert</span></div>
            <Toggle on={prefs.critical} onChange={(v) => setPref('critical', v)} />
          </div>
          <div className="flex items-center justify-between p-3 bg-navy-700/40 rounded-lg">
            <div className="flex items-center gap-3"><WifiOff size={18} className="text-wqi-poor" /><span className="text-sm text-slate-200">Offline Device Warning</span></div>
            <Toggle on={prefs.offline} onChange={(v) => setPref('offline', v)} />
          </div>
        </div>
        <div className="mt-4 p-4 border border-dashed border-cyan-500/30 rounded-lg bg-navy-700/20">
          <div className="flex items-center gap-2 mb-1"><Send size={16} className="text-cyan-400" /><p className="text-sm font-semibold text-slate-200">Telegram Linking</p><span className="ml-auto text-xs px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">Phase 6</span></div>
          <p className="text-xs text-slate-400">Connect your Telegram account to receive instant WQI alerts on mobile. Coming in Phase 6.</p>
        </div>
      </div>

      {role === 'admin' && (
        <div className="card p-6">
          <h2 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2"><Sliders size={20} /> Experimental WQI Weights (Admin)</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {Object.entries(weights).map(([k, v]) => (
              <div key={k}>
                <label className="block text-sm text-slate-300 mb-1 capitalize">{k} <span className="text-cyan-400">({v}%)</span></label>
                <input type="range" min="0" max="100" value={v} onChange={(e) => setWeights((w) => ({ ...w, [k]: +e.target.value }))} className="w-full" />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">Total: {Object.values(weights).reduce((a, b) => a + b, 0)}%</p>
          <div className="mt-6 flex items-center justify-between p-3 bg-navy-700/40 rounded-lg max-w-sm">
            <div className="flex items-center gap-3"><Clock size={18} className="text-cyan-400" /><span className="text-sm text-slate-200">Stale Device Timeout</span></div>
            <div className="flex items-center gap-2">
              <input type="number" value={timeout} onChange={(e) => setTimeoutMin(+e.target.value)} className="w-20 bg-navy-800 text-slate-100 border border-cyan-500/20 rounded px-2 py-1 text-sm" />
              <span className="text-sm text-slate-400">min</span>
            </div>
          </div>
          <button className="btn-primary mt-6">Save Settings</button>
        </div>
      )}
    </div>
  )
}
