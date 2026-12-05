import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Droplets, TrendingUp, Shield, Zap, Radio, Cpu } from 'lucide-react'
import WqiArcGauge from '../../components/charts/WqiArcGauge'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050B14] text-slate-100 overflow-hidden relative">
      <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-50">
            <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.3)]">
              <span className="text-slate-950 font-extrabold text-sm">AP</span>
            </div>
            <span className="text-lg tracking-tight font-extrabold bg-gradient-to-r from-slate-100 to-sky-400 bg-clip-text text-transparent">AquaPulse</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Request Access</Link>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 pt-16 pb-24 grid lg:grid-cols-12 gap-12 items-center">
        <motion.div className="lg:col-span-7 space-y-6 text-left" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            UN SDG 6 • Real-Time IoT Water Intelligence
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-50 leading-[1.1]">
            Abyssal-Grade <br />
            <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">Hydrological Telemetry</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-xl leading-relaxed">
            Enterprise real-time water quality monitoring platform deployed across distributed IoT sensor networks in Wayanad, Kerala. Securing public health with AI-driven analytics.
          </p>
          <div className="flex gap-4 pt-2 flex-wrap">
            <Link to="/register" className="btn-primary flex items-center gap-2 py-3 px-6 text-base shadow-[0_0_25px_rgba(2,132,199,0.4)]">
              Request Consumer Access <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary py-3 px-6 text-base">Authority Portal</Link>
          </div>
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10">
            <div><p className="text-3xl font-extrabold text-slate-50 tabular-nums">6</p><p className="text-xs text-slate-400 mt-1">Wayanad Nodes</p></div>
            <div><p className="text-3xl font-extrabold text-emerald-400 tabular-nums">99.9%</p><p className="text-xs text-slate-400 mt-1">Uptime SLA</p></div>
            <div><p className="text-3xl font-extrabold text-sky-400 tabular-nums">5m</p><p className="text-xs text-slate-400 mt-1">Telemetry Interval</p></div>
          </div>
        </motion.div>

        <motion.div className="lg:col-span-5 relative" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.2 }}>
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Radio size={18} className="text-sky-400 animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-wider text-slate-300">Live Basin Telemetry Stream</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">NODE-ACTIVE</span>
            </div>
            <div className="flex flex-col items-center justify-center py-4 relative">
              <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                <div className="w-48 h-48 rounded-full border border-sky-400 animate-sonar-ripple" />
              </div>
              <WqiArcGauge wqi={82} size={190} />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
              <div className="p-3 rounded-xl bg-slate-800/80 border border-white/5">
                <p className="text-xs text-slate-400 font-mono">AP-WYD-001</p>
                <p className="text-sm font-bold text-slate-200 mt-0.5">Thalappuzha Bridge</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-emerald-400 font-medium">Online</span>
                  <span className="font-mono text-slate-300">72 WQI</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/80 border border-white/5">
                <p className="text-xs text-slate-400 font-mono">AP-WYD-002</p>
                <p className="text-sm font-bold text-slate-200 mt-0.5">Mananthavady Ghat</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-emerald-400 font-medium">Online</span>
                  <span className="font-mono text-slate-300">68 WQI</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20 border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Enterprise Water Intelligence</h2>
          <p className="text-slate-400">Engineered for environmental boards, municipal water authorities, and private well owners.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Droplets, title: 'Real-Time Telemetry', desc: 'Sub-minute sensor updates across distributed IoT nodes with automatic anomaly flagging.' },
            { icon: TrendingUp, title: 'WQI AI Analytics', desc: 'Advanced Water Quality Index calculations incorporating multi-parameter weighted models.' },
            { icon: Shield, title: 'Regulatory Compliance', desc: 'Automated compliance reporting, incident logs, and CSV/print export for state boards.' },
            { icon: Cpu, title: 'Edge Sensor Ready', desc: 'Support for ESP32/Arduino MQTT telemetry ingestion with robust offline buffering.' },
          ].map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div key={i} className="glass-panel p-6 rounded-2xl" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 w-fit mb-4">
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-100 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      <footer className="border-t border-white/10 py-12 text-center text-slate-400 text-sm">
        <p>&copy; 2026 AquaPulse IoT Platform. Abyssal Glassmorphism Architecture. All rights reserved.</p>
      </footer>
    </div>
  )
}
