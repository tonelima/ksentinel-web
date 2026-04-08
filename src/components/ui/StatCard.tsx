import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accent?: 'brand' | 'down' | 'degraded' | 'neutral'
  sub?: string
}

const accentMap = {
  brand:    { bg: 'bg-brand/10',            icon: 'text-brand',          border: 'border-brand/20' },
  down:     { bg: 'bg-status-down/10',      icon: 'text-status-down',    border: 'border-status-down/20' },
  degraded: { bg: 'bg-status-degraded/10',  icon: 'text-status-degraded',border: 'border-status-degraded/20' },
  neutral:  { bg: 'bg-bg-raised',           icon: 'text-slate-400',      border: 'border-bg-border' },
}

export function StatCard({ label, value, icon: Icon, accent = 'neutral', sub }: StatCardProps) {
  const a = accentMap[accent]
  return (
    <div className="card p-5 flex items-start gap-4 animate-slide-in">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', a.bg, 'border', a.border)}>
        <Icon size={18} className={a.icon} />
      </div>
      <div className="min-w-0">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-display font-700 text-white leading-none">{value}</p>
        {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  )
}
