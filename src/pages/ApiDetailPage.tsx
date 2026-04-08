import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Clock,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useConfig, useResults, useMetrics, useDeleteConfig, useToggleConfig } from '@/hooks/useApi'
import { PageLoader, ErrorState } from '@/components/ui/Feedback'
import StatusBadge from '@/components/ui/StatusBadge'
import { LatencyChart, UptimeBar } from '@/components/charts/LatencyChart'
import { formatLatency, formatInterval, formatDate, timeAgo, cn } from '@/lib/utils'
import type { MonitoringStatus } from '@/types'

export default function ApiDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const configId = Number(id)

  const { data: config, isLoading: loadingConfig } = useConfig(configId)
  const { data: results } = useResults(configId)
  const { data: metrics } = useMetrics(configId)
  const deleteMutation = useDeleteConfig()
  const toggleMutation = useToggleConfig()

  if (loadingConfig) return <PageLoader />
  if (!config) return <ErrorState message="API nao encontrada." />

  const status: MonitoringStatus = !config.enabled
    ? 'UNKNOWN'
    : config.consecutiveFailures > 0
      ? 'DOWN'
      : 'UP'

  const handleDelete = () => {
    if (confirm(`Remover "${config.name}"?`)) {
      deleteMutation.mutate(configId, { onSuccess: () => navigate('/apis') })
    }
  }

  const resultList = results?.content ?? []

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/apis" className="p-2 rounded-lg hover:bg-bg-raised text-slate-500 hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-2xl font-700 text-white">{config.name}</h1>
              <StatusBadge status={status} pulse={status === 'UP'} />
            </div>
            <p className="text-slate-500 text-sm font-mono">{config.url}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleMutation.mutate(configId)}
            className="p-2 rounded-lg hover:bg-bg-raised text-slate-400 hover:text-white transition-colors"
            title={config.enabled ? 'Desativar' : 'Ativar'}
          >
            {config.enabled ? <ToggleRight size={18} className="text-brand" /> : <ToggleLeft size={18} />}
          </button>
          <Link to={`/apis/${configId}/edit`} className="p-2 rounded-lg hover:bg-bg-raised text-slate-400 hover:text-white transition-colors">
            <Pencil size={16} />
          </Link>
          <button onClick={handleDelete} className="p-2 rounded-lg hover:bg-status-down/10 text-slate-400 hover:text-status-down transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Uptime (24h)', value: metrics ? `${metrics.uptimePercent.toFixed(1)}%` : '-', icon: TrendingUp, accent: 'brand' },
          { label: 'Latencia media', value: formatLatency(metrics?.avgLatencyMs), icon: Zap, accent: 'neutral' },
          { label: 'Total checks', value: metrics?.totalChecks ?? '-', icon: CheckCircle2, accent: 'neutral' },
          { label: 'Falhas', value: metrics?.failureCount ?? '-', icon: AlertCircle, accent: (metrics?.failureCount ?? 0) > 0 ? 'down' : 'neutral' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">{label}</p>
            <p
              className={cn(
                'text-xl font-display font-700',
                accent === 'brand' ? 'text-gradient' : accent === 'down' ? 'text-status-down' : 'text-white'
              )}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 card p-5">
          <p className="text-sm font-medium text-white mb-1">Latencia (ultimas verificacoes)</p>
          <p className="text-xs text-slate-500 mb-4">Tempo de resposta em ms</p>
          <LatencyChart results={resultList} />
        </div>

        <div className="card p-5">
          <p className="text-sm font-medium text-white mb-4">Configuracao</p>
          <dl className="space-y-3">
              {[
              { label: 'Empresa', value: config.company?.name ?? 'Sem empresa' },
              { label: 'Metodo', value: config.httpMethod },
              { label: 'Intervalo', value: formatInterval(config.intervalSeconds) },
              { label: 'Timeout', value: `${config.timeoutSeconds}s` },
              { label: 'Auth', value: config.authType },
              { label: 'Verificado', value: timeAgo(config.lastCheckedAt) },
              { label: 'Falhas', value: config.consecutiveFailures },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="text-xs font-mono text-slate-300">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-white">Historico de status</p>
          <p className="text-xs text-slate-500">Ultimas 60 verificacoes</p>
        </div>
        <UptimeBar results={resultList} />
        <div className="flex gap-4 mt-3">
          {[
            { label: 'Online', color: 'bg-status-up' },
            { label: 'Offline', color: 'bg-status-down' },
            { label: 'Degradado', color: 'bg-status-degraded' },
            { label: 'Timeout', color: 'bg-status-timeout' },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={cn('w-2 h-2 rounded-sm', color)} />
              <span className="text-xs text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-bg-border">
          <p className="text-sm font-medium text-white">Historico de verificacoes</p>
        </div>
        {resultList.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-10">Nenhuma verificacao registrada ainda.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-bg-border">
                {['Status', 'HTTP', 'Latencia', 'Detalhes', 'Horario'].map((h) => (
                  <th key={h} className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-5 py-2.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-bg-border">
              {resultList.map((r) => (
                <tr key={r.id} className="hover:bg-bg-raised transition-colors">
                  <td className="px-5 py-3">
                    <StatusBadge status={r.status} size="sm" />
                  </td>
                  <td className="px-5 py-3">
                    <span className={cn('text-xs font-mono', r.httpStatus && r.httpStatus < 400 ? 'text-status-up' : 'text-status-down')}>
                      {r.httpStatus ?? '-'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-mono text-slate-300">{formatLatency(r.latencyMs)}</span>
                  </td>
                  <td className="px-5 py-3 max-w-[240px]">
                    <span className="text-xs text-slate-500 truncate block">{r.errorMessage ?? r.validationDetails ?? '-'}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock size={10} />
                      {formatDate(r.checkedAt)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
