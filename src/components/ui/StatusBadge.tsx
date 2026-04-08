import { cn, statusBg, statusDot } from '@/lib/utils'
import type { MonitoringStatus } from '@/types'

interface Props {
  status: MonitoringStatus
  pulse?: boolean
  size?: 'sm' | 'md'
}

const labels: Record<MonitoringStatus, string> = {
  UP:       'Online',
  DOWN:     'Offline',
  DEGRADED: 'Degradado',
  TIMEOUT:  'Timeout',
  UNKNOWN:  'Desconhecido',
}

export default function StatusBadge({ status, pulse = false, size = 'md' }: Props) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 font-mono font-medium border rounded-full',
      statusBg(status),
      size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1',
    )}>
      <span className="relative flex shrink-0">
        {pulse && status === 'UP' && (
          <span className={cn('animate-pulse-ring absolute inline-flex h-full w-full rounded-full opacity-75', statusDot(status))} />
        )}
        <span className={cn('rounded-full', statusDot(status), size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')} />
      </span>
      {labels[status]}
    </span>
  )
}
