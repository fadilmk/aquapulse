import React from 'react'
import { motion } from 'framer-motion'
import { getWqiStatusColor, getWqiStatusLabel } from '../../data/demoStations'

export default function WqiArcGauge({ wqi = 85, size = 180, label = 'Water Quality Index' }) {
  const statusColor = getWqiStatusColor(wqi)
  const statusLabel = getWqiStatusLabel(wqi)

  // 240-degree arc parameters
  const radius = (size / 2) - 20
  const center = size / 2
  const circumference = 2 * Math.PI * radius
  const arcLength = circumference * (240 / 360)
  const strokeDashoffset = arcLength - (arcLength * Math.min(100, Math.max(0, wqi))) / 100

  return (
    <div className="flex flex-col items-center justify-center relative p-4" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-240">
        {/* Background Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#1E293B"
          strokeWidth="12"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Animated Value Arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={statusColor}
          strokeWidth="12"
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 10px ${statusColor}50)` }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-0.5">WQI Score</span>
        <motion.span
          className="text-4xl font-extrabold text-slate-50 tabular-nums tracking-tight"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          {wqi}
        </motion.span>
        <div className="mt-1 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold" style={{ backgroundColor: `${statusColor}15`, borderColor: `${statusColor}40`, color: statusColor }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: statusColor }} />
          {statusLabel}
        </div>
      </div>
    </div>
  )
}
