import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { MonitoringStatus } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function statusColor(status: MonitoringStatus): string {
  const map: Record<MonitoringStatus, string> = {
    UP:       'text-status-up',
    DOWN:     'text-status-down',
    DEGRADED: 'text-status-degraded',
    TIMEOUT:  'text-status-timeout',
    UNKNOWN:  'text-status-unknown',
  }
  return map[status] ?? 'text-status-unknown'
}

export function statusBg(status: MonitoringStatus): string {
  const map: Record<MonitoringStatus, string> = {
    UP:       'bg-status-up/10 text-status-up border-status-up/20',
    DOWN:     'bg-status-down/10 text-status-down border-status-down/20',
    DEGRADED: 'bg-status-degraded/10 text-status-degraded border-status-degraded/20',
    TIMEOUT:  'bg-status-timeout/10 text-status-timeout border-status-timeout/20',
    UNKNOWN:  'bg-status-unknown/10 text-status-unknown border-status-unknown/20',
  }
  return map[status] ?? map.UNKNOWN
}

export function statusDot(status: MonitoringStatus): string {
  const map: Record<MonitoringStatus, string> = {
    UP:       'bg-status-up',
    DOWN:     'bg-status-down',
    DEGRADED: 'bg-status-degraded',
    TIMEOUT:  'bg-status-timeout',
    UNKNOWN:  'bg-status-unknown',
  }
  return map[status] ?? 'bg-status-unknown'
}

export function formatLatency(ms?: number): string {
  if (ms == null) return '—'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function formatInterval(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`
}

export function formatDate(iso?: string): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

export function timeAgo(iso?: string): string {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s atrás`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m atrás`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h atrás`
  return `${Math.floor(h / 24)}d atrás`
}
