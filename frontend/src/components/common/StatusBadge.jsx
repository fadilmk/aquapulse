import { getWqiStatus, getWqiStatusLabel } from '../../data/demoStations'

export default function StatusBadge({ wqi, status = 'active', size = 'md' }) {
  const qiStatus = getWqiStatus(wqi)
  const label = getWqiStatusLabel(wqi)

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  }

  const statusClasses = {
    excellent: 'badge-wqi-excellent',
    good: 'badge-wqi-good',
    fair: 'badge-wqi-fair',
    poor: 'badge-wqi-poor',
    offline: 'badge-offline',
  }

  const badgeClass = status === 'offline' ? statusClasses.offline : statusClasses[qiStatus]

  return (
    <div className={`inline-flex items-center gap-2 rounded-full font-semibold ${sizeClasses[size]} ${badgeClass}`}>
      <span className="status-dot-active"></span>
      {wqi !== undefined ? `${wqi}/100 • ${label}` : status}
    </div>
  )
}
