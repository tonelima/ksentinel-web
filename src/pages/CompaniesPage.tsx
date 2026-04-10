import { useMemo, useState } from 'react'
import { Building2, Pencil, Trash2, X } from 'lucide-react'
import { useCreateCompany, useCompanies, useDeleteCompany, useUpdateCompany } from '@/hooks/useApi'
import { Empty, ErrorState, PageLoader, Spinner } from '@/components/ui/Feedback'
import { cn } from '@/lib/utils'
import type { Company } from '@/types'

type FormState = {
  name: string
  description: string
  notificationEmailsText: string
}

const initialFormState: FormState = {
  name: '',
  description: '',
  notificationEmailsText: '',
}

const parseNotificationEmails = (value: string) =>
  value
    .split(/[\n,;]/)
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

function getBackendErrorMessage(error: unknown, fallback: string) {
  const responseData = (error as { response?: { data?: unknown } })?.response?.data
  if (typeof responseData === 'string' && responseData.trim()) return responseData

  if (responseData && typeof responseData === 'object') {
    if ('message' in responseData) {
      const message = String((responseData as { message: unknown }).message)
      if (message.trim()) return message
    }

    if ('errors' in responseData && Array.isArray((responseData as { errors?: unknown[] }).errors)) {
      const first = (responseData as { errors: unknown[] }).errors[0]
      if (typeof first === 'string' && first.trim()) return first
      if (first && typeof first === 'object' && 'message' in (first as Record<string, unknown>)) {
        const msg = String((first as { message: unknown }).message)
        if (msg.trim()) return msg
      }
    }
  }

  return fallback
}

export default function CompaniesPage() {
  const { data: companies, isLoading, error } = useCompanies()
  const createMutation = useCreateCompany()
  const updateMutation = useUpdateCompany()
  const deleteMutation = useDeleteCompany()

  const [form, setForm] = useState<FormState>(initialFormState)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [nameFilter, setNameFilter] = useState('')

  const filteredCompanies = useMemo(() => {
    if (!companies) return []
    const normalized = nameFilter.trim().toLowerCase()
    if (!normalized) return companies

    return companies.filter((company) => {
      const byName = company.name.toLowerCase().includes(normalized)
      const byDescription = company.description?.toLowerCase().includes(normalized)
      return byName || byDescription
    })
  }, [companies, nameFilter])

  if (isLoading) return <PageLoader />
  if (error) return <ErrorState message="Nao foi possivel carregar as empresas." />

  const resetForm = () => {
    setForm(initialFormState)
    setEditingId(null)
  }

  const startEdit = (company: Company) => {
    setFeedback(null)
    setEditingId(company.id)
    setForm({
      name: company.name,
      description: company.description ?? '',
      notificationEmailsText: company.notificationEmails?.join('\n') ?? '',
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedback(null)

    const name = form.name.trim()
    const description = form.description.trim()
    const notificationEmails = parseNotificationEmails(form.notificationEmailsText)

    if (!name) {
      setFeedback('Informe o nome da empresa.')
      return
    }

    if (notificationEmails.some((email) => !isEmail(email))) {
      setFeedback('Informe apenas e-mails de notificacao validos.')
      return
    }

    const payload = {
      name,
      description: description || undefined,
      notificationEmails,
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data: payload })
        setFeedback('Empresa atualizada com sucesso.')
      } else {
        await createMutation.mutateAsync(payload)
        setFeedback('Empresa criada com sucesso.')
      }
      resetForm()
    } catch (submitError) {
      setFeedback(getBackendErrorMessage(submitError, 'Nao foi possivel salvar a empresa.'))
    }
  }

  const handleDelete = async (company: Company) => {
    setFeedback(null)

    if (!confirm(`Excluir a empresa "${company.name}"?`)) return

    try {
      await deleteMutation.mutateAsync(company.id)
      setFeedback('Empresa removida com sucesso.')
      if (editingId === company.id) resetForm()
    } catch (deleteError) {
      const status = (deleteError as { response?: { status?: number } })?.response?.status
      if (status === 409) {
        setFeedback('Esta empresa possui APIs vinculadas. Remova ou mova as APIs antes de excluir.')
        return
      }

      setFeedback(getBackendErrorMessage(deleteError, 'Nao foi possivel excluir a empresa.'))
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-700 text-white">Empresas</h1>
        <p className="text-slate-400 text-sm">Cadastre e mantenha as empresas para agrupar monitoramento de APIs.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[360px,1fr] gap-6">
        <div className="card p-5 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-white">{editingId ? 'Editar empresa' : 'Nova empresa'}</h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1"
              >
                <X size={12} /> Cancelar edicao
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="company-name" className="block text-xs text-slate-400 font-medium mb-1.5">Nome *</label>
              <input
                id="company-name"
                value={form.name}
                onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))}
                className={cn(
                  'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600',
                  'focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-colors'
                )}
                placeholder="Ex: ACME"
              />
            </div>

            <div>
              <label htmlFor="company-description" className="block text-xs text-slate-400 font-medium mb-1.5">Descricao</label>
              <textarea
                id="company-description"
                value={form.description}
                onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))}
                className={cn(
                  'w-full min-h-[92px] resize-y bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600',
                  'focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-colors'
                )}
                placeholder="Opcional"
              />
            </div>

            <div>
              <label htmlFor="company-notification-emails" className="block text-xs text-slate-400 font-medium mb-1.5">
                E-mails de notificacao
              </label>
              <textarea
                id="company-notification-emails"
                value={form.notificationEmailsText}
                onChange={(event) => setForm((state) => ({ ...state, notificationEmailsText: event.target.value }))}
                className={cn(
                  'w-full min-h-[92px] resize-y bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600',
                  'focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-colors'
                )}
                placeholder="ops@empresa.com&#10;dev@empresa.com"
              />
              <p className="text-xs text-slate-500 mt-1">Um por linha, separados por virgula ou ponto e virgula.</p>
            </div>

            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand text-bg-base px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors disabled:opacity-50"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Spinner className="w-3.5 h-3.5" />}
              {editingId ? 'Salvar alteracoes' : 'Criar empresa'}
            </button>
          </form>

          {feedback && (
            <p className={cn('text-xs rounded-lg px-3 py-2 border', feedback.includes('sucesso')
              ? 'text-status-up border-status-up/30 bg-status-up/10'
              : 'text-status-down border-status-down/30 bg-status-down/10'
            )}>
              {feedback}
            </p>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-bg-border p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-white">Empresas cadastradas</h2>
              <span className="text-xs text-slate-400">{filteredCompanies.length} itens</span>
            </div>
            <input
              type="text"
              value={nameFilter}
              onChange={(event) => setNameFilter(event.target.value)}
              placeholder="Buscar por nome ou descricao..."
              className={cn(
                'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500',
                'focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand'
              )}
            />
          </div>

          {!companies?.length ? (
            <Empty
              icon={Building2}
              title="Nenhuma empresa cadastrada"
              description="Crie a primeira empresa para organizar o monitoramento por cliente."
            />
          ) : !filteredCompanies.length ? (
            <p className="text-sm text-slate-400 text-center py-10">Nenhuma empresa encontrada para o filtro informado.</p>
          ) : (
            <div className="divide-y divide-bg-border">
              {filteredCompanies.map((company) => (
                <div key={company.id} className="px-5 py-4 flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{company.name}</p>
                    <p className="text-xs text-slate-400 break-words">
                      {company.description?.trim() || 'Sem descricao'}
                    </p>
                    <p className="text-xs text-slate-500 break-words">
                      {company.notificationEmails?.length
                        ? company.notificationEmails.join(', ')
                        : 'Sem e-mails de notificacao'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(company)}
                      className="p-1.5 rounded-md hover:bg-bg-border text-slate-500 hover:text-white transition-colors"
                      title="Editar empresa"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(company)}
                      disabled={deleteMutation.isPending}
                      className="p-1.5 rounded-md hover:bg-status-down/10 text-slate-500 hover:text-status-down transition-colors disabled:opacity-50"
                      title="Excluir empresa"
                    >
                      {deleteMutation.isPending ? <Spinner className="w-3.5 h-3.5" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {!companies?.length && (
        <div className="card-raised p-4 border border-brand/20 bg-brand/5">
          <p className="text-sm text-slate-200">
            Depois de criar uma empresa, voce podera selecionar a empresa no cadastro de APIs e visualizar blocos por empresa no dashboard.
          </p>
        </div>
      )}
    </div>
  )
}
