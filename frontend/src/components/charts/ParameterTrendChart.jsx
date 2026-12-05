import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ParameterTrendChart({ data, parameter, title }) {
  if (!data || data.length === 0) {
    return (
      <div className="card p-6 h-80 flex items-center justify-center text-slate-400">
        <p>No data available</p>
      </div>
    )
  }

  const chartData = data.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: item.wqi || item[parameter],
  }))

  return (
    <div className="card p-6">
      <h3 className="text-lg font-bold text-cyan-400 mb-4">{title || 'Trend Chart'}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(56, 189, 248, 0.1)" />
          <XAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
          <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B162C',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#06B6D4' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#06B6D4"
            dot={{ fill: '#14B8A6' }}
            activeDot={{ r: 6 }}
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
