// Demo Station Data - Kerala Region (Mananthavady, Wayanad)
// All data is marked as DEMO MODE. Each station exposes consistent lowercase
// camelCase numeric keys: ph, turbidity, tds, ec so averages never produce NaN.

const mkHistory = (base) =>
  Array.from({ length: 30 }).map((_, i) => {
    const wobble = Math.sin(i / 3) * 2
    return {
      timestamp: new Date(Date.now() - (29 - i) * 48 * 60000),
      ph: +(base.ph + Math.cos(i / 4) * 0.2).toFixed(2),
      turbidity: +(base.turbidity + Math.sin(i / 5) * 0.4).toFixed(2),
      tds: Math.round(base.tds + Math.cos(i / 6) * 12),
      ec: Math.round(base.ec + Math.sin(i / 6) * 20),
      wqi: Math.max(0, Math.min(100, Math.round(base.wqi + wobble))),
    }
  })

const RAW = [
  { id:'AP-WYD-001', name:'Thalappuzha Bridge', lat:11.8545, lng:75.9482, address:'Thalappuzha River, Mananthavady, Kerala', status:'online', base:{ ph:7.2, turbidity:2.3, tds:185, ec:450, wqi:72 } },
  { id:'AP-WYD-002', name:'Mananthavady Ghat', lat:11.8014, lng:76.0042, address:'Kabini River, Mananthavady, Kerala', status:'online', base:{ ph:7.1, turbidity:3.2, tds:210, ec:380, wqi:68 } },
  { id:'AP-WYD-003', name:'Panamaram Confluence', lat:11.7418, lng:76.0745, address:'Panamaram Junction, Mananthavady, Kerala', status:'online', base:{ ph:7.4, turbidity:5.8, tds:340, ec:520, wqi:58 } },
  { id:'AP-WYD-004', name:'Kattikulam Station', lat:11.8682, lng:76.0510, address:'Bavali Stream, Kattikulam, Kerala', status:'online', base:{ ph:7.0, turbidity:1.2, tds:150, ec:280, wqi:78 } },
  { id:'AP-WYD-005', name:'Periya Ghat', lat:11.8410, lng:75.8995, address:'Periya Ghat, Mananthavady, Kerala', status:'offline', base:{ ph:6.8, turbidity:0.5, tds:120, ec:190, wqi:82 } },
  { id:'AP-WYD-006', name:'Consumer Well #14', lat:11.8055, lng:76.0018, address:'Private Well, Mananthavady, Kerala', status:'online', base:{ ph:7.3, turbidity:0.3, tds:175, ec:320, wqi:85 } },
]

export const DEMO_STATIONS = RAW.map((r) => {
  const history = mkHistory(r.base)
  const latest = history[history.length - 1]
  return {
    id: r.id,
    name: r.name,
    location: { lat: r.lat, lng: r.lng, address: r.address },
    wqi: latest.wqi,
    status: r.status,
    lastUpdate: new Date(Date.now() - 2 * 60000),
    parameters: {
      ph: r.base.ph,
      turbidity: r.base.turbidity,
      tds: r.base.tds,
      ec: r.base.ec,
      dissolvedOxygen: 8.0,
      temperature: 24.0,
      conductivity: r.base.ec,
    },
    latestReadings: { ph: r.base.ph, turbidity: r.base.turbidity, tds: r.base.tds, ec: r.base.ec, wqi: latest.wqi },
    historicalData: history.map((h) => ({ timestamp: h.timestamp, wqi: h.wqi })),
    history,
  }
})

export const getWqiStatus = (wqi) => { if (wqi >= 80) return 'excellent'; if (wqi >= 60) return 'good'; if (wqi >= 40) return 'fair'; return 'poor' }
export const getWqiStatusColor = (wqi) => { const c = { excellent:'#10B981', good:'#84CC16', fair:'#F59E0B', poor:'#EF4444' }; return c[getWqiStatus(wqi)] }
export const getWqiStatusLabel = (wqi) => { const l = { excellent:'Excellent', good:'Good', fair:'Fair', poor:'Poor' }; return l[getWqiStatus(wqi)] }
export const DEMO_USERS = { admin:{id:'user_admin_001',name:'Admin User',email:'admin@aquapulse.demo',role:'admin'}, authority:{id:'user_auth_001',name:'Authority Officer',email:'officer@aquapulse.demo',role:'authority'}, consumer:{id:'user_cons_001',name:'Public Consumer',email:'consumer@aquapulse.demo',role:'consumer'} }
export default { DEMO_STATIONS, getWqiStatus, getWqiStatusColor, getWqiStatusLabel, DEMO_USERS }