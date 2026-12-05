import React from 'react'
import { motion } from 'framer-motion'
import { Droplets, Gauge, Zap, Activity } from 'lucide-react'

const icons = {
  ph: Droplets,
  turbidity: Gauge,
  tds: Zap,
  ec: Activity,
}

export default function SensorParameterCard({ title, value, unit, previous, history = [], min = 0, max = 10, warningThreshold = 7, criticalThreshold = 9, paramKey = 'ph' }) {
  const Icon = icons[paramKey] || Activity
  const delta = previous !== undefined ? (value - previous).toFixed(2) : null
  const isPositive = delta !== null && Number(delta) >= 0

  // Sparkline points (normalize to 40x16 SVG box)
  const sparkPoints = history.length > 1 ? history : [value * 0.95, value * 0.98, value * 1.02, value]
  const minVal = Math.min(...sparkPoints)
  const maxVal = Math.max(...sparkPoints)
  const range = maxVal - minVal || 1

  const points = sparkPoints.map((v, i) => {
    const x = (i / (sparkPoints.length - 1)) * 90
    const y = 35 - ((v - minVal) / range) * 28
    return `${x},${y}`
  }).join(' ')

  // Range meter bar position percentage
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))

  return (
    <motion.div
      className="card flex flex-col justify-between"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Icon size={18} />
          </div>
          <span className="text-sm font-medium text-slate-300">{title}</span>
        </div>
        {delta !== null && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border tabular-nums ${isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-sky-500/10 text-sky-400 border-sky-500/20'}`}>
            {isPositive ? '+' : ''}{delta}
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between mb-4">
        <div>
          <span className="text-3xl font-extrabold text-slate-50 tabular-nums tracking-tight">{value}</span>
          {unit && <span className="ml-1.5 text-sm font-medium text-slate-400">{unit}</span>}
        </div>
        {/* Mini Sparkline */}
        <div className="w-24 h-10">
          <svg viewBox="0 0 90 40" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id={`grad-${paramKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <polygon points={`0,40 ${points} 90,40`} fill={`url(#grad-${paramKey})`} />
            <polyline fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
          </svg>
        </div>
      </div>

      {/* Threshold Bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
          <span>Safe: {min}</span>
          <span>Max: {max}</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden relative border border-white/5">
          <div className="absolute top-0 bottom-0 left-0 bg-emerald-500/30" style={{ width: '70%' }} />
          <div className="absolute top-0 bottom-0 left-[70%] bg-amber-500/30" style={{ width: '20%' }} />
          <div className="absolute top-0 bottom-0 left-[90%] bg-red-500/30" style={{ width: '10%' }} />
          {/* Indicator Dot */}
          <div className="absolute top-0 bottom-0 w-1.5 bg-slate-50 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)] transform -translate-x-1/2 transition-all duration-500" style={{ left: `${pct}%` }} />
        </div>
      </div>
    </motion.div>
  )
}
