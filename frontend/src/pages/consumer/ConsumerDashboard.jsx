import { TrendingUp, AlertCircle } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import ParameterTrendChart from '../../components/charts/ParameterTrendChart'
import SettingsPanel from '../../components/common/SettingsPanel'

export default function ConsumerDashboard() {
  const location = useLocation()
  const subpath = location.pathname.replace(/^(\/demo)?\/consumer\/?/, '').replace(/\/+$/, '')

  if (subpath === 'settings') return <SettingsPanel role="consumer" />

  const trendingData = [
    { timestamp: new Date(Date.now() - 23 * 3600000), wqi: 80, ph: 7.1, turbidity: 1.0 },
    { timestamp: new Date(Date.now() - 20 * 3600000), wqi: 81, ph: 7.15, turbidity: 0.95 },
    { timestamp: new Date(Date.now() - 16 * 3600000), wqi: 81, ph: 7.18, turbidity: 0.90 },
    { timestamp: new Date(Date.now() - 12 * 3600000), wqi: 82, ph: 7.2, turbidity: 0.85 },
    { timestamp: new Date(Date.now() - 8 * 3600000), wqi: 82, ph: 7.2, turbidity: 0.80 },
    { timestamp: new Date(Date.now() - 4 * 3600000), wqi: 82, ph: 7.2, turbidity: 0.80 },
    { timestamp: new Date(), wqi: 82, ph: 7.2, turbidity: 0.80 },
  ]

  if (subpath === '' || subpath === 'overview') {
    return (
      <div className="space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Water Quality</h1>
            <p className="text-slate-400">Private water source monitoring</p>
          </div>
          <div className="bg-cyan-500/20 border border-cyan-500/50 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-300 uppercase font-semibold">Assigned Device</p>
            <p className="text-sm text-cyan-400 font-mono mt-1">WELL-KER-2024-001</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-wqi-excellent/20 to-wqi-excellent/5 border border-wqi-excellent/50 rounded-lg p-8 text-center">
          <p className="text-sm text-slate-300 uppercase font-semibold mb-2">Experimental WQI</p>
          <div className="text-6xl font-bold text-wqi-excellent mb-2">82</div>
          <p className="text-lg text-wqi-excellent font-semibold mt-2">Excellent Water Quality</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div className="card p-4"><p className="text-xs text-slate-400 font-semibold mb-2">pH</p><p className="text-2xl font-bold text-gradient">7.2</p></div>
          <div className="card p-4"><p className="text-xs text-slate-400 font-semibold mb-2">Turbidity</p><p className="text-2xl font-bold text-gradient">0.8 <span className="text-sm text-slate-400">NTU</span></p></div>
          <div className="card p-4"><p className="text-xs text-slate-400 font-semibold mb-2">TDS</p><p className="text-2xl font-bold text-gradient">180 <span className="text-sm text-slate-400">mg/L</span></p></div>
          <div className="card p-4"><p className="text-xs text-slate-400 font-semibold mb-2">EC</p><p className="text-2xl font-bold text-gradient">350 <span className="text-sm text-slate-400">µS/cm</span></p></div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-cyan-400 mb-4">WQI Contributions</h2>
          <div className="space-y-3">
            {[{n:'pH',c:18},{n:'Turbidity',c:28},{n:'TDS',c:15},{n:'EC',c:20},{n:'Bacteria',c:12}].map((i,k)=>(
              <div key={k} className="flex gap-3">
                <div className="flex-1">
                  <div className="flex justify-between mb-1"><span className="text-sm text-slate-200">{i.n}</span><span className="text-xs text-cyan-400">{i.c}%</span></div>
                  <div className="bg-navy-700 h-2 rounded"><div className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 rounded" style={{width:`${i.c}%`}}></div></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex gap-4 border-b border-white/10 mb-6">
            <button className="pb-3 px-4 font-semibold text-sky-400 border-b-2 border-sky-400">24h Trends</button>
            <button className="pb-3 px-4 font-semibold text-slate-400 hover:text-cyan-400">Alerts</button>
          </div>
          <div className="space-y-6">
            <ParameterTrendChart data={trendingData} parameter="wqi" title="WQI (24h)" />
            <ParameterTrendChart data={trendingData} parameter="ph" title="pH (24h)" />
            <ParameterTrendChart data={trendingData} parameter="turbidity" title="Turbidity (24h)" />
          </div>
        </div>

        <div className="card p-6 bg-navy-700/30">
          <h3 className="text-sm font-bold text-cyan-400 uppercase mb-3">Device Status</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div><p className="text-slate-400">Name</p><p className="text-cyan-300">Home Well - Kitchen</p></div>
            <div><p className="text-slate-400">Status</p><p className="text-wqi-excellent">Active & Connected</p></div>
            <div><p className="text-slate-400">Type</p><p className="text-cyan-300">Private Well Sensor</p></div>
          </div>
        </div>
      </div>
    )
  }

  if (subpath === 'trends') {
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Historical Trends</h1><p className="text-slate-400">24h assigned sensor data</p></div>
        <div className="card p-6"><ParameterTrendChart data={trendingData} parameter="wqi" title="WQI (24h)" /></div>
        <div className="card p-6"><ParameterTrendChart data={trendingData} parameter="ph" title="pH (24h)" /></div>
        <div className="card p-6"><ParameterTrendChart data={trendingData} parameter="turbidity" title="Turbidity (24h)" /></div>
      </div>
    )
  }

  if (subpath === 'alerts') {
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">My Alerts</h1><p className="text-slate-400">Threshold & offline notices</p></div>
        <div className="card p-6 space-y-3">
          <div className="p-3 rounded border bg-wqi-excellent/10 border-wqi-excellent/50"><p className="text-sm">Device synchronized successfully</p><p className="text-xs text-slate-400 mt-1">3 minutes ago</p></div>
          <div className="p-3 rounded border bg-cyan-500/10 border-cyan-500/50"><p className="text-sm">All parameters within safe thresholds</p><p className="text-xs text-slate-400 mt-1">1 hour ago</p></div>
        </div>
      </div>
    )
  }

  return null
}
