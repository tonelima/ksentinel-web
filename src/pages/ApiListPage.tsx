import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Radio, Pencil, Trash2, ToggleLeft, ToggleRight, ExternalLink, Building2 } from 'lucide-react'
import { useCompanies, useConfigs, useDeleteConfig, useToggleConfig } from '@/hooks/useApi'
import { PageLoader, ErrorState, Empty } from '@/components/ui/Feedback'
import StatusBadge from '@/components/ui/StatusBadge'
import { cn, formatInterval, timeAgo } from '@/lib/utils'
import type { ApiConfig, MonitoringStatus } from '@/types'

export default function ApiListPage() {
  const [nameFilter, setNameFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | MonitoringStatus>('ALL')
  const [companyFilter, setCompanyFilter] = useState<number | 'ALL'>('ALL')

  const selectedCompanyId = companyFilter === 'ALL' ? undefined : companyFilter
  const { data: configs, isLoading, error } = useConfigs(selectedCompanyId)
  const { data: companies, isLoading: loadingCompanies } = useCompanies()

  const deleteMutation = useDeleteConfig()
  const toggleMutation = useToggleConfig()

  const getMonitoringStatus = (api: ApiConfig): MonitoringStatus => {
    if (!api.enabled) return 'UNKNOWN'
    return api.consecutiveFailures > 0 ? 'DOWN' : 'UP'
  }

  const filteredConfigs = useMemo(() => {
    if (!configs?.length) return []

    const normalizedNameFilter = nameFilter.trim().toLowerCase()

    return configs.filter((api) => {
      const status = getMonitoringStatus(api)
      const matchesName =
        !normalizedNameFilter ||
        api.name.toLowerCase().includes(normalizedNameFilter) ||
        api.company?.name?.toLowerCase().includes(normalizedNameFilter)

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter
      return matchesName && matchesStatus
    })
  }, [configs, nameFilter, statusFilter])

  const hasFilters = Boolean(nameFilter.trim()) || statusFilter !== 'ALL' || companyFilter !== 'ALL'

  if (isLoading || loadingCompanies) return <PageLoader />
  if (error) return <ErrorState message="Nao foi possivel carregar as APIs." />

  const hasCompanies = Boolean(companies?.length)

  const handleDelete = (api: ApiConfig) => {
    if (confirm(`Remover "${api.name}"? Esta acao nao pode ser desfeita.`)) {
      deleteMutation.mutate(api.id)
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="font-display text-2xl font-700 text-white mb-1">APIs</h1>
          <p className="text-slate-400 text-sm">
            {filteredConfigs.length}
            {hasFilters ? ` de ${configs?.length ?? 0}` : ''} APIs cadastradas
          </p>
        </div>
        <Link
          to="/apis/new"
          className="flex items-center justify-center gap-2 bg-brand text-bg-base px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors"
        >
          <Plus size={15} strokeWidth={2.5} />
          Nova API
        </Link>
      </div>

      {!hasCompanies ? (
        <div className="card">
          <Empty
            icon={Building2}
            title="Cadastre uma empresa antes de monitorar APIs"
            description="As APIs agora precisam estar vinculadas a uma empresa."
            action={
              <Link to="/companies" className="bg-brand text-bg-base px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors">
                Ir para empresas
              </Link>
            }
          />
        </div>
      ) : !configs?.length ? (
        <div className="card">
          <Empty
            icon={Radio}
            title={companyFilter === 'ALL' ? 'Nenhuma API cadastrada' : 'Nenhuma API nesta empresa'}
            description="Comece adicionando a primeira API para monitoramento."
            action={
              <Link to="/apis/new" className="bg-brand text-bg-base px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors">
                Cadastrar API
              </Link>
            }
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="border-b border-bg-border p-4 grid grid-cols-1 lg:grid-cols-[1fr,220px,240px] gap-3 lg:items-end">
            <div>
              <label htmlFor="api-name-filter" className="text-xs text-slate-500 uppercase tracking-wider block mb-1">
                Nome da API
              </label>
              <input
                id="api-name-filter"
                type="text"
                placeholder="Buscar por API ou empresa..."
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                className={cn(
                  'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500',
                  'focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand'
                )}
              />
            </div>
            <div>
              <label htmlFor="api-status-filter" className="text-xs text-slate-500 uppercase tracking-wider block mb-1">
                Status
              </label>
              <select
                id="api-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | MonitoringStatus)}
                className={cn(
                  'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white',
                  'focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand'
                )}
              >
                <option value="ALL">Todos</option>
                <option value="UP">UP</option>
                <option value="DOWN">DOWN</option>
                <option value="UNKNOWN">UNKNOWN</option>
              </select>
            </div>
            <div>
              <label htmlFor="api-company-filter" className="text-xs text-slate-500 uppercase tracking-wider block mb-1">
                Empresa
              </label>
              <select
                id="api-company-filter"
                value={companyFilter}
                onChange={(e) => {
                  const value = e.target.value
                  setCompanyFilter(value === 'ALL' ? 'ALL' : Number(value))
                }}
                className={cn(
                  'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white',
                  'focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand'
                )}
              >
                <option value="ALL">Todas empresas</option>
                {companies?.map((company) => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="border-b border-bg-border">
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-5 py-3">API</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-4 py-3">Empresa</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-4 py-3 hidden md:table-cell">Auth</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Intervalo</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-left text-xs text-slate-500 font-medium uppercase tracking-wider px-4 py-3 hidden md:table-cell">Ultima verificacao</th>
                  <th className="px-4 py-3 w-32" />
                </tr>
              </thead>
              <tbody className="divide-y divide-bg-border">
                {filteredConfigs.length ? filteredConfigs.map((api) => {
                  const status = getMonitoringStatus(api)

                  return (
                    <tr key={api.id} className="hover:bg-bg-raised transition-colors group">
                      <td className="px-5 py-3.5">
                        <Link to={`/apis/${api.id}`} className="block">
                          <p className="text-sm font-medium text-white group-hover:text-brand transition-colors truncate max-w-[220px]">
                            {api.name}
                          </p>
                          <p className="text-xs text-slate-500 font-mono truncate max-w-[260px] flex items-center gap-1">
                            {api.url}
                            <ExternalLink size={9} className="shrink-0" />
                          </p>
                        </Link>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-xs text-slate-300">
                          {api.company?.name ?? 'Sem empresa'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 hidden md:table-cell">
                        <span className="text-xs font-mono bg-bg-raised border border-bg-border text-slate-400 px-2 py-0.5 rounded">
                          {api.authType}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 hidden lg:table-cell">
                        <span className="text-xs text-slate-400 font-mono">{formatInterval(api.intervalSeconds)}</span>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={status} size="sm" pulse={status === 'UP'} />
                      </td>

                      <td className="px-4 py-3.5 hidden md:table-cell">
                        <span className="text-xs text-slate-500">{timeAgo(api.lastCheckedAt)}</span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => toggleMutation.mutate(api.id)}
                            title={api.enabled ? 'Desativar' : 'Ativar'}
                            className="p-1.5 rounded-md hover:bg-bg-border text-slate-500 hover:text-white transition-colors"
                          >
                            {api.enabled
                              ? <ToggleRight size={16} className="text-brand" />
                              : <ToggleLeft size={16} />
                            }
                          </button>
                          <Link
                            to={`/apis/${api.id}/edit`}
                            className="p-1.5 rounded-md hover:bg-bg-border text-slate-500 hover:text-white transition-colors"
                          >
                            <Pencil size={14} />
                          </Link>
                          <button
                            onClick={() => handleDelete(api)}
                            className="p-1.5 rounded-md hover:bg-status-down/10 text-slate-500 hover:text-status-down transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-400">
                      Nenhuma API encontrada para os filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
