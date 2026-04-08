import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Building2, CheckCircle2, Clock, Radio } from 'lucide-react'
import { useCompanies, useDashboard } from '@/hooks/useApi'
import { Empty, ErrorState, PageLoader } from '@/components/ui/Feedback'
import { StatCard } from '@/components/ui/StatCard'
import StatusBadge from '@/components/ui/StatusBadge'
import { cn, timeAgo } from '@/lib/utils'
import type { ApiConfig, CompanyDashboardGroup, MonitoringStatus } from '@/types'

type DashboardCompanyBlock = {
  companyId: number
  companyName: string
  companyDescription?: string | null
  totalApis: number
  enabledApis: number
  downApis: number
  configs: ApiConfig[]
}

const getStatusForConfig = (config: ApiConfig): MonitoringStatus => {
  if (!config.enabled) return 'UNKNOWN'
  return config.consecutiveFailures > 0 ? 'DOWN' : 'UP'
}

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboard()
  const { data: companies, isLoading: loadingCompanies } = useCompanies()
  const [companyFilter, setCompanyFilter] = useState<number | 'ALL'>('ALL')

  const companyDescriptionById = useMemo(() => {
    const entries = (companies ?? []).map((company) => [company.id, company.description] as const)
    return new Map(entries)
  }, [companies])

  const companyBlocks = useMemo<DashboardCompanyBlock[]>(() => {
    if (!data) return []

    const mergeWithAllCompanies = (baseBlocks: DashboardCompanyBlock[]) => {
      const blockMap = new Map(baseBlocks.map((block) => [block.companyId, block]))
      for (const company of companies ?? []) {
        if (blockMap.has(company.id)) continue
        blockMap.set(company.id, {
          companyId: company.id,
          companyName: company.name,
          companyDescription: company.description,
          totalApis: 0,
          enabledApis: 0,
          downApis: 0,
          configs: [],
        })
      }

      return Array.from(blockMap.values()).sort((a, b) => a.companyName.localeCompare(b.companyName))
    }

    const groupsFromDashboard = data.companies ?? []

    if (groupsFromDashboard.length > 0) {
      const fromDashboard = groupsFromDashboard.map((group) => ({
        ...group,
        companyDescription: companyDescriptionById.get(group.companyId),
      }))

      return mergeWithAllCompanies(fromDashboard)
    }

    const grouped = new Map<number, CompanyDashboardGroup>()

    for (const config of data.configs) {
      const companyId = config.company?.id
      const companyName = config.company?.name
      if (!companyId || !companyName) continue

      const current = grouped.get(companyId)
      if (!current) {
        grouped.set(companyId, {
          companyId,
          companyName,
          totalApis: 1,
          enabledApis: config.enabled ? 1 : 0,
          downApis: config.enabled && config.consecutiveFailures > 0 ? 1 : 0,
          configs: [config],
        })
        continue
      }

      current.totalApis += 1
      if (config.enabled) current.enabledApis += 1
      if (config.enabled && config.consecutiveFailures > 0) current.downApis += 1
      current.configs.push(config)
    }

    const fromConfigs = Array.from(grouped.values()).map((group) => ({
      ...group,
      companyDescription: companyDescriptionById.get(group.companyId),
    }))

    return mergeWithAllCompanies(fromConfigs)
  }, [companies, companyDescriptionById, data])

  const filteredBlocks = useMemo(() => {
    if (companyFilter === 'ALL') return companyBlocks
    return companyBlocks.filter((block) => block.companyId === companyFilter)
  }, [companyBlocks, companyFilter])

  const totalApis = filteredBlocks.reduce((acc, block) => acc + block.totalApis, 0)
  const totalEnabled = filteredBlocks.reduce((acc, block) => acc + block.enabledApis, 0)
  const totalDown = filteredBlocks.reduce((acc, block) => acc + block.downApis, 0)
  const totalUp = filteredBlocks.reduce((acc, block) => {
    const upByCompany = block.configs.filter((config) => config.enabled && config.consecutiveFailures === 0).length
    return acc + upByCompany
  }, 0)

  if (isLoading || loadingCompanies) return <PageLoader />
  if (error) return <ErrorState message="Nao foi possivel carregar o dashboard." />
  if (!data) return null

  const hasCompanies = Boolean(companies?.length)

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-700 text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm">Visao geral do monitoramento por empresa.</p>
      </div>

      {!hasCompanies ? (
        <div className="card">
          <Empty
            icon={Building2}
            title="Crie uma empresa para iniciar o monitoramento"
            description="As APIs monitoradas agora pertencem a uma empresa."
            action={
              <Link to="/companies" className="bg-brand text-bg-base px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors">
                Cadastrar empresa
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="card p-4 grid grid-cols-1 md:grid-cols-[1fr,260px] gap-3 items-end">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Filtro de empresa</p>
              <p className="text-sm text-slate-300">Use o filtro para analisar um cliente especifico ou todas as empresas.</p>
            </div>
            <select
              value={companyFilter}
              onChange={(event) => {
                const value = event.target.value
                setCompanyFilter(value === 'ALL' ? 'ALL' : Number(value))
              }}
              className={cn(
                'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white',
                'focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand'
              )}
            >
              <option value="ALL">Todas empresas</option>
              {companyBlocks.map((block) => (
                <option key={block.companyId} value={block.companyId}>{block.companyName}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total de APIs" value={totalApis} icon={Radio} accent="neutral" />
            <StatCard label="Ativas" value={totalEnabled} icon={CheckCircle2} accent="brand" />
            <StatCard label="Online" value={totalUp} icon={CheckCircle2} accent="brand" />
            <StatCard label="Com falha" value={totalDown} icon={AlertTriangle} accent={totalDown > 0 ? 'down' : 'neutral'} />
          </div>

          {!filteredBlocks.length ? (
            <div className="card py-12 text-center">
              <p className="text-slate-400 text-sm">Nenhuma empresa encontrada para o filtro selecionado.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBlocks.map((block) => (
                <section
                  key={block.companyId}
                  className={cn('card overflow-hidden border', block.downApis > 0 ? 'border-status-down/50' : 'border-bg-border')}
                >
                  <div className={cn(
                    'px-5 py-4 border-b border-bg-border flex flex-col md:flex-row md:items-center md:justify-between gap-3',
                    block.downApis > 0 ? 'bg-status-down/5' : 'bg-transparent'
                  )}>
                    <div className="min-w-0">
                      <h2 className="text-base font-medium text-white truncate">{block.companyName}</h2>
                      {block.companyDescription?.trim() && (
                        <p className="text-xs text-slate-400 mt-1">{block.companyDescription}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 w-full md:w-auto md:min-w-[280px]">
                      <div className="card-raised p-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Total</p>
                        <p className="text-sm font-semibold text-white">{block.totalApis}</p>
                      </div>
                      <div className="card-raised p-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Ativas</p>
                        <p className="text-sm font-semibold text-brand">{block.enabledApis}</p>
                      </div>
                      <div className="card-raised p-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Falha</p>
                        <p className={cn('text-sm font-semibold', block.downApis > 0 ? 'text-status-down' : 'text-slate-200')}>
                          {block.downApis}
                        </p>
                      </div>
                    </div>
                  </div>

                  {!block.configs.length ? (
                    <p className="px-5 py-8 text-sm text-slate-400">Nenhuma API vinculada a esta empresa.</p>
                  ) : (
                    <div className="divide-y divide-bg-border">
                      {block.configs.map((api) => {
                        const status = getStatusForConfig(api)

                        return (
                          <Link
                            key={api.id}
                            to={`/apis/${api.id}`}
                            className="flex items-center gap-4 px-5 py-3.5 hover:bg-bg-raised transition-colors group"
                          >
                            <div className={cn(
                              'w-2 h-2 rounded-full shrink-0',
                              status === 'UP' && 'bg-status-up',
                              status === 'DOWN' && 'bg-status-down',
                              status === 'UNKNOWN' && 'bg-status-unknown'
                            )} />

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate group-hover:text-brand transition-colors">
                                {api.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate font-mono">{api.url}</p>
                            </div>

                            <StatusBadge status={status} size="sm" pulse={status === 'UP'} />

                            <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 w-24 justify-end">
                              <Clock size={10} />
                              {timeAgo(api.lastCheckedAt)}
                            </div>

                            <ArrowRight size={14} className="text-slate-600 group-hover:text-brand transition-colors shrink-0" />
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
