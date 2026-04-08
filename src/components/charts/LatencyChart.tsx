import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { MonitoringResult } from '@/types'
import { formatDate } from '@/lib/utils'

interface LatencyChartProps {
  results: MonitoringResult[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card-raised px-3 py-2 text-xs border border-bg-border shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} style={{ color: entry.color }} className="font-mono">
          {entry.name}: {entry.value}ms
        </p>
      ))}
    </div>
  )
}

export function LatencyChart({ results }: LatencyChartProps) {
  const data = [...results]
    .reverse()
    .slice(-30)
    .map((result) => ({
      time: new Date(result.checkedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      latency: result.latencyMs ?? 0,
      status: result.status,
    }))

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00e5a0" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2330" vertical={false} />
        <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="latency"
          name="Latencia"
          stroke="#00e5a0"
          strokeWidth={1.5}
          fill="url(#latencyGrad)"
          dot={false}
          activeDot={{ r: 4, fill: '#00e5a0', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

interface UptimeBarProps {
  results: MonitoringResult[]
}

export function UptimeBar({ results }: UptimeBarProps) {
  const recent = [...results].reverse().slice(-60)

  const colorMap: Record<string, string> = {
    UP: '#00e5a0',
    DOWN: '#ff4d6d',
    DEGRADED: '#ffb547',
    TIMEOUT: '#9b8afb',
    UNKNOWN: '#374151',
  }

  return (
    <div className="flex gap-0.5 items-end h-8">
      {recent.map((result, index) => (
        <div
          key={index}
          title={`${result.status} - ${formatDate(result.checkedAt)}`}
          className="flex-1 rounded-sm min-w-[3px] cursor-pointer transition-opacity hover:opacity-70"
          style={{
            backgroundColor: colorMap[result.status] ?? '#374151',
            height: result.status === 'UP' ? '100%' : result.status === 'DEGRADED' ? '70%' : '40%',
          }}
        />
      ))}
      {recent.length === 0 && (
        <p className="text-slate-600 text-xs">Sem dados</p>
      )}
    </div>
  )
}
