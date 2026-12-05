import { AlertCircle, TrendingUp, FileText, MapPin, Download } from 'lucide-react'
import { useState, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts'
import WqiInteractiveMap from '../../components/map/WqiInteractiveMap'
import StatusBadge from '../../components/common/StatusBadge'
import { DEMO_STATIONS } from '../../data/demoStations'
import SettingsPanel from '../../components/common/SettingsPanel'
import { useAuth } from '../../contexts/AuthContext'

const finite = (v) => Number.isFinite(v)
const avgOf = (arr, key) => {
  const vals = arr.map((s) => s.parameters?.[key]).filter(finite)
  if (!vals.length) return 0
  return vals.reduce((a, b) => a + b, 0) / vals.length
}
const WINDOW_HOURS = { '24 Hours': 24, '7 Days': 168, '30 Days': 720 }

export default function AuthorityDashboard() {
  const location = useLocation()
  const subpath = location.pathname.replace(/^(\/demo)?\/authority\/?/, '').replace(/\/+$/, '')
  const { userProfile } = useAuth() || {}
  const isDemo = location.pathname.startsWith('/demo')

  const assigned = userProfile?.assignedDevices
  const hasAssignedFilter = Array.isArray(assigned) && assigned.length > 0 && !isDemo
  const stationsList = hasAssignedFilter
    ? DEMO_STATIONS.filter(s => assigned.includes(s.id || s.deviceId))
    : DEMO_STATIONS

  const [stationFilter, setStationFilter] = useState('all')
  const [windowLabel, setWindowLabel] = useState('24 Hours')
  const [authAlertTab, setAuthAlertTab] = useState('All')
  const [authStationFilter, setAuthStationFilter] = useState('all')

  const [basinAlerts, setBasinAlerts] = useState([
    { id: 'bal_1', stationId: 'AP-WYD-005', stationName: 'Periya Ghat Headwater Checkpost', type: 'DEVICE_OFFLINE', param: 'Connection', value: 'Offline (60m)', threshold: 'Active', severity: 'offline', timestamp: new Date(Date.now() - 3600000), acknowledged: false },
    { id: 'bal_2', stationId: 'AP-WYD-003', stationName: 'Panamaram – Kabini Confluence', type: 'THRESHOLD_BREACH', param: 'Turbidity', value: '5.8 NTU', threshold: '> 5.0 NTU', severity: 'critical', timestamp: new Date(Date.now() - 1800000), acknowledged: false },
    { id: 'bal_3', stationId: 'AP-WYD-002', stationName: 'Mananthavady Valliyoorkavu Ghat', type: 'THRESHOLD_BREACH', param: 'TDS', value: '310 mg/L', threshold: '> 300 mg/L', severity: 'warning', timestamp: new Date(Date.now() - 7200000), acknowledged: true },
  ])

  const acknowledgeBasinAlert = (id) => {
    setBasinAlerts(basinAlerts.map(a => a.id === id ? { ...a, acknowledged: true } : a))
  }

  const alertStations = stationsList.filter((s) => s.wqi < 60)
  const validStations = useMemo(
    () => stationsList.filter((s) =>
      finite(s.parameters?.ph) && finite(s.parameters?.turbidity) &&
      finite(s.parameters?.tds) && finite(s.parameters?.ec)),
    [stationsList],
  )

  const chartStations = stationFilter === 'all'
    ? validStations
    : validStations.filter((s) => s.id === stationFilter)

  const chartData = useMemo(() => {
    const hours = WINDOW_HOURS[windowLabel] ?? 24
    const cutoff = Date.now() - hours * 3600000
    const stations = stationFilter === 'all'
      ? validStations
      : validStations.filter((s) => s.id === stationFilter)
    if (!stations.length) return []
    const base = stations[0].history.filter((h) => h.timestamp.getTime() >= cutoff)
    return base.map((point, idx) => {
      const row = { time: point.timestamp.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit' }) }
      stations.forEach((s) => {
        const h = s.history.filter((x) => x.timestamp.getTime() >= cutoff)[idx]
        if (h) {
          row[`${s.id}_ph`] = h.ph
          row[`${s.id}_turbidity`] = h.turbidity
          row[`${s.id}_tds`] = h.tds
          row[`${s.id}_ec`] = h.ec
        }
      })
      return row
    })
  }, [stationFilter, windowLabel, validStations])

  const comparison = useMemo(() => {
    const hours = WINDOW_HOURS[windowLabel] ?? 24
    const cutoff = Date.now() - hours * 3600000
    return chartStations.map((s) => {
      const hist = s.history.filter((h) => h.timestamp.getTime() >= cutoff)
      const wqis = hist.map((h) => h.wqi).filter(finite)
      const stat = (arr) => arr.length
        ? { min: Math.min(...arr), avg: arr.reduce((a, b) => a + b, 0) / arr.length, max: Math.max(...arr) }
        : { min: 0, avg: 0, max: 0 }
      return { station: s, wqi: stat(wqis), ph: stat(hist.map(h=>h.ph).filter(finite)), tds: stat(hist.map(h=>h.tds).filter(finite)), ec: stat(hist.map(h=>h.ec).filter(finite)), turb: stat(hist.map(h=>h.turbidity).filter(finite)) }
    })
  }, [chartStations, windowLabel])

  const lineColors = ['#06B6D4', '#14B8A6', '#84CC16', '#F59E0B', '#EF4444', '#22D3EE']
  const renderMultiLine = (key) =>
    chartStations.map((s, i) => (
      <Line key={s.id} type="monotone" dataKey={`${s.id}_${key}`} name={s.name} stroke={lineColors[i % lineColors.length]} strokeWidth={2} dot={false} connectNulls />
    ))
  const axisStyle = { background:'#0B162C', border:'1px solid rgba(56,189,248,0.3)', borderRadius:8 }

  if (subpath === 'settings') return <SettingsPanel role="authority" />

  if (subpath === 'map') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-2">Live WQI Map</h1>
          <p className="text-slate-400">Full-network interactive station map — Wayanad, Kerala</p>
        </div>
        <div className="h-[calc(100vh-9rem)] min-h-[540px] w-full rounded-xl overflow-hidden border border-cyan-500/10">
          <WqiInteractiveMap />
        </div>
      </div>
    )
  }

  if (subpath === '' || subpath === 'overview') {
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Authority Dashboard</h1><p className="text-slate-400">Water quality monitoring & compliance</p></div>
        <div className="grid md:grid-cols-3 gap-4">
          {[{label:'Monitored Sites',value:DEMO_STATIONS.length,i:MapPin},{label:'Active Alerts',value:alertStations.length,i:AlertCircle},{label:'Compliance',value:'94%',i:TrendingUp}].map((s,i)=><div key={i} className="card p-6"><s.i size={24} className="text-cyan-400 mb-2"/><p className="text-slate-400 text-sm">{s.label}</p><p className="text-3xl font-bold text-gradient mt-2">{s.value}</p></div>)}
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96"><div className="card p-4 h-full"><h2 className="text-lg font-bold mb-4 text-cyan-400">Network Map</h2><WqiInteractiveMap /></div></div>
          <div className="card p-6"><h2 className="text-lg font-bold mb-4 text-wqi-poor flex items-center gap-2"><AlertCircle size={20} />Active Alerts</h2><div className="space-y-3">{alertStations.slice(0,5).map(s=><div key={s.id} className="p-3 bg-wqi-poor/10 border border-wqi-poor/30 rounded-lg"><p className="text-sm font-semibold text-slate-200">{s.name}</p><p className="text-xs text-slate-400 mt-1">WQI: {s.wqi}/100</p></div>)}</div></div>
        </div>
        <div className="card p-6"><h2 className="text-lg font-bold mb-4 text-cyan-400">Site Compliance</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b border-cyan-500/20"><tr className="text-slate-400"><th className="text-left py-3">Site</th><th className="text-center py-3">WQI</th><th className="text-center py-3">7-Day</th><th className="text-center py-3">Status</th></tr></thead><tbody>{DEMO_STATIONS.map(s=><tr key={s.id} className="border-b border-cyan-500/10"><td className="py-3">{s.name}</td><td className="py-3 text-center"><StatusBadge wqi={s.wqi} size="sm" /></td><td className="py-3 text-center text-cyan-400 tabular">{Math.round(s.historicalData.slice(-7).reduce((x,d)=>x+d.wqi,0)/7)}/100</td><td className="py-3 text-center">{s.wqi>=60?<span className="text-wqi-excellent">Compliant</span>:<span className="text-wqi-poor">Review</span>}</td></tr>)}</tbody></table></div></div>
      </div>
    )
  }

  if (subpath === 'analytics') {
    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Historical Analytics</h1><p className="text-slate-400">Multi-station parameter comparison</p></div>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="card p-6"><p className="font-semibold text-cyan-400 mb-2">Avg pH</p><p className="text-3xl font-bold tabular">{avgOf(validStations,'ph').toFixed(1)}</p></div>
          <div className="card p-6"><p className="font-semibold text-cyan-400 mb-2">Avg Turbidity</p><p className="text-3xl font-bold tabular">{avgOf(validStations,'turbidity').toFixed(1)} <span className="text-base text-slate-400">NTU</span></p></div>
          <div className="card p-6"><p className="font-semibold text-cyan-400 mb-2">Avg TDS</p><p className="text-3xl font-bold tabular">{Math.round(avgOf(validStations,'tds'))} <span className="text-base text-slate-400">mg/L</span></p></div>
          <div className="card p-6"><p className="font-semibold text-cyan-400 mb-2">Avg EC</p><p className="text-3xl font-bold tabular">{Math.round(avgOf(validStations,'ec'))} <span className="text-base text-slate-400">µS/cm</span></p></div>
        </div>
        <div className="card p-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-400 font-medium">Station</label>
            <select value={stationFilter} onChange={(e) => setStationFilter(e.target.value)} className="bg-navy-800 text-slate-100 border border-cyan-500/20 rounded-lg px-3 py-1.5 text-sm">
              <option value="all">All Stations</option>
              {DEMO_STATIONS.map((s) => (<option key={s.id} value={s.id}>{s.id} — {s.name}</option>))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-400 font-medium">Window</label>
            <div className="inline-flex rounded-lg overflow-hidden border border-cyan-500/20">
              {Object.keys(WINDOW_HOURS).map((w) => (<button key={w} onClick={() => setWindowLabel(w)} className={`px-3 py-1.5 text-sm font-medium transition-colors ${windowLabel === w ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:bg-navy-800'}`}>{w}</button>))}
            </div>
          </div>
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-cyan-400 mb-4">pH Trend</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[6, 9]} />
                <Tooltip contentStyle={axisStyle} labelStyle={{ color:'#06B6D4' }} />
                <Legend />
                <ReferenceLine y={6.5} stroke="#F59E0B" strokeDasharray="4 4" />
                <ReferenceLine y={8.5} stroke="#F59E0B" strokeDasharray="4 4" />
                {renderMultiLine('ph')}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-bold text-cyan-400 mb-4">Turbidity Trend (NTU)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={axisStyle} labelStyle={{ color:'#06B6D4' }} />
                <Legend />
                <ReferenceLine y={5.0} stroke="#EF4444" strokeDasharray="4 4" />
                {renderMultiLine('turbidity')}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-bold text-cyan-400 mb-4">Total Dissolved Solids — TDS (mg/L)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={axisStyle} labelStyle={{ color:'#06B6D4' }} />
                <Legend />
                <ReferenceLine y={300} stroke="#EF4444" strokeDasharray="4 4" />
                {renderMultiLine('tds')}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-bold text-cyan-400 mb-4">Electrical Conductivity — EC (µS/cm)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={axisStyle} labelStyle={{ color:'#06B6D4' }} />
                <Legend />
                <ReferenceLine y={500} stroke="#EF4444" strokeDasharray="4 4" />
                {renderMultiLine('ec')}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-cyan-400 mb-4">Station Historical Comparison — {windowLabel}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-cyan-500/20"><tr className="text-slate-400"><th className="text-left py-3">Station</th><th className="text-center py-3">pH (min/avg/max)</th><th className="text-center py-3">Turbidity (min/avg/max)</th><th className="text-center py-3">TDS (min/avg/max)</th><th className="text-center py-3">EC (min/avg/max)</th><th className="text-center py-3">WQI Trend</th></tr></thead>
              <tbody>
                {comparison.map((c) => (
                  <tr key={c.station.id} className="border-b border-cyan-500/10 hover:bg-navy-700/30">
                    <td className="py-3 font-medium text-slate-200">{c.station.id} — {c.station.name}</td>
                    <td className="py-3 text-center tabular">{c.ph.min.toFixed(1)} / {c.ph.avg.toFixed(1)} / {c.ph.max.toFixed(1)}</td>
                    <td className="py-3 text-center tabular">{c.turb.min.toFixed(1)} / {c.turb.avg.toFixed(1)} / {c.turb.max.toFixed(1)}</td>
                    <td className="py-3 text-center tabular">{c.tds.min} / {Math.round(c.tds.avg)} / {c.tds.max}</td>
                    <td className="py-3 text-center tabular">{c.ec.min} / {Math.round(c.ec.avg)} / {c.ec.max}</td>
                    <td className="py-3 text-center"><StatusBadge wqi={Math.round(c.wqi.avg)} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  if (subpath === 'alerts') {
    const filteredBasinAlerts = basinAlerts.filter(a => {
      if (authStationFilter !== 'all' && a.stationId !== authStationFilter) return false
      if (authAlertTab === 'All') return true
      if (authAlertTab === 'Critical') return a.severity === 'critical'
      if (authAlertTab === 'Warning') return a.severity === 'warning'
      if (authAlertTab === 'Offline') return a.severity === 'offline'
      return true
    })

    return (
      <div className="space-y-8">
        <div><h1 className="text-4xl font-bold mb-2">Basin Alerts & Incident Log</h1><p className="text-slate-400">Read-only network monitoring alerts across Wayanad basin</p></div>
        <div className="card p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-400 font-medium">Filter Station:</label>
              <select value={authStationFilter} onChange={(e) => setAuthStationFilter(e.target.value)} className="bg-navy-800 text-slate-100 border border-cyan-500/20 rounded-lg px-3 py-1.5 text-sm">
                <option value="all">All Stations</option>
                {DEMO_STATIONS.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap gap-1 bg-navy-900 p-1 rounded-lg border border-cyan-500/20">
              {['All', 'Critical', 'Warning', 'Offline'].map(tab => (
                <button key={tab} onClick={() => setAuthAlertTab(tab)} className={`px-3 py-1.5 text-xs font-semibold rounded-md ${authAlertTab === tab ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'text-slate-400'}`}>{tab}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-cyan-500/20"><tr className="text-slate-400"><th className="text-left py-3">Station</th><th className="text-left py-3">Type</th><th className="text-left py-3">Parameter & Value</th><th className="text-left py-3">Timestamp</th><th className="text-center py-3">Severity</th><th className="text-center py-3">Status</th><th className="text-right py-3">Action</th></tr></thead>
              <tbody>
                {filteredBasinAlerts.length === 0 ? (
                  <tr><td colSpan="7" className="text-center py-8 text-slate-400">No basin alerts match the filter</td></tr>
                ) : (
                  filteredBasinAlerts.map(a => (
                    <tr key={a.id} className="border-b border-cyan-500/10 hover:bg-navy-700/30">
                      <td className="py-3 font-medium text-slate-200">{a.stationId} — {a.stationName}</td>
                      <td className="py-3 text-cyan-300 font-mono text-xs">{a.type}</td>
                      <td className="py-3 text-slate-300 tabular">{a.param}: <strong>{a.value}</strong> <span className="text-xs text-slate-500">({a.threshold})</span></td>
                      <td className="py-3 text-slate-400 tabular">{a.timestamp.toLocaleTimeString()}</td>
                      <td className="py-3 text-center"><span className={`px-2 py-0.5 rounded text-xs uppercase ${a.severity === 'critical' ? 'bg-wqi-poor/20 text-wqi-poor' : a.severity === 'warning' ? 'bg-wqi-fair/20 text-wqi-fair' : 'bg-slate-700 text-slate-300'}`}>{a.severity}</span></td>
                      <td className="py-3 text-center">{a.acknowledged ? <span className="text-wqi-excellent text-xs">Acknowledged</span> : <span className="text-wqi-fair text-xs">Pending Review</span>}</td>
                      <td className="py-3 text-right">{!a.acknowledged ? <button onClick={() => acknowledgeBasinAlert(a.id)} className="px-3 py-1 bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded text-xs hover:bg-cyan-500/30">Acknowledge</button> : <span className="text-xs text-slate-500">—</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  if (subpath === 'reports') {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center"><div><h1 className="text-4xl font-bold mb-2">Water Quality Reports</h1><p className="text-slate-400">Station compliance & export</p></div><div className="flex gap-2"><button onClick={()=>alert('CSV - Phase 2')} className="btn-primary flex items-center gap-2"><Download size={18} />CSV</button><button onClick={()=>window.print()} className="btn-secondary flex items-center gap-2"><FileText size={18} />Print</button></div></div>
        <div className="card p-6"><h2 className="text-lg font-bold mb-4 text-cyan-400">Compliance Summary</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b border-cyan-500/20"><tr className="text-slate-400"><th className="text-left py-3">Station</th><th className="text-center py-3">WQI</th><th className="text-center py-3">pH</th><th className="text-center py-3">Turbidity</th><th className="text-right py-3">Status</th></tr></thead><tbody>{DEMO_STATIONS.map(s=><tr key={s.id} className="border-b border-cyan-500/10"><td className="py-3">{s.name}</td><td className="py-3 text-center"><StatusBadge wqi={s.wqi} size="sm" /></td><td className="py-3 text-center tabular">{s.parameters.ph.toFixed(1)}</td><td className="py-3 text-center tabular">{s.parameters.turbidity.toFixed(1)} NTU</td><td className="py-3 text-right">{s.wqi>=60?<span className="text-wqi-excellent">Compliant</span>:<span className="text-wqi-poor">Review</span>}</td></tr>)}</tbody></table></div></div>
      </div>
    )
  }

  return null
}
