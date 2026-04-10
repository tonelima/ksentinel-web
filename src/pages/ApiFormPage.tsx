import { useEffect, forwardRef } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useCompanies, useConfig, useCreateConfig, useUpdateConfig } from '@/hooks/useApi'
import { Spinner } from '@/components/ui/Feedback'
import { cn } from '@/lib/utils'
import type { AuthType, HttpMethod, RuleType } from '@/types'

const ruleSchema = z.object({
  ruleType: z.enum(['STATUS_CODE', 'JSON_BODY', 'LATENCY']),
  expectedStatus: z.preprocess(
    (value) => (value === '' || value === null || Number.isNaN(value) ? undefined : value),
    z.number().optional()
  ),
  jsonPath: z.preprocess((value) => (value === null ? undefined : value), z.string().optional()),
  operator: z.preprocess((value) => (value === null ? undefined : value), z.string().optional()),
  expectedValue: z.preprocess((value) => (value === null ? undefined : value), z.string().optional()),
  maxLatencyMs: z.preprocess(
    (value) => (value === '' || value === null || Number.isNaN(value) ? undefined : value),
    z.number().optional()
  ),
  description: z.preprocess((value) => (value === null ? undefined : value), z.string().optional()),
})

const isValidPingTarget = (value: string) => {
  const target = value.trim()
  if (!target) return false

  const ipv4Regex = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/
  const hostnameRegex = /^(?=.{1,253}$)(?!-)(?:[a-zA-Z0-9-]{1,63}\.)*[a-zA-Z0-9-]{1,63}$/

  return ipv4Regex.test(target) || hostnameRegex.test(target)
}

const schema = z.object({
  name: z.string().min(1, 'Nome obrigatorio').max(255),
  companyId: z.number().min(1, 'Empresa obrigatoria'),
  url: z.string().min(1, 'Destino obrigatorio'),
  httpMethod: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'PING']),
  intervalSeconds: z.number().min(5).max(86400),
  timeoutSeconds: z.number().min(1).max(120),
  enabled: z.boolean(),
  authType: z.enum(['NONE', 'BASIC', 'BEARER', 'API_KEY', 'OAUTH2']),
  description: z.string().optional(),
  alertEmail: z.string().email('E-mail invalido').optional().or(z.literal('')),
  alertWebhookUrl: z.string().url('URL invalida').optional().or(z.literal('')),
  notificationDelayMinutes: z.number().min(0).max(1440),
  requestHeaders: z.string().optional(),
  requestBody: z.string().optional(),
  credUsername: z.string().optional(),
  credPassword: z.string().optional(),
  credToken: z.string().optional(),
  credApiKey: z.string().optional(),
  credApiKeyHeader: z.string().optional(),
  credClientId: z.string().optional(),
  credClientSecret: z.string().optional(),
  credTokenUrl: z.string().optional(),
  credScope: z.string().optional(),
  validationRules: z.array(ruleSchema).optional(),
}).superRefine((values, ctx) => {
  if (values.httpMethod === 'PING') {
    if (!isValidPingTarget(values.url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['url'],
        message: 'Informe um IP ou host valido para PING',
      })
    }
    return
  }

  const urlCheck = z.string().url('URL invalida').safeParse(values.url)
  if (!urlCheck.success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['url'],
      message: 'URL invalida',
    })
  }
})

type FormValues = z.infer<typeof schema>

function getFirstErrorMessage(errorObj: unknown): string | null {
  if (!errorObj || typeof errorObj !== 'object') return null

  for (const value of Object.values(errorObj as Record<string, unknown>)) {
    if (!value) continue
    if (typeof value === 'object' && 'message' in value) {
      const msg = (value as { message?: unknown }).message
      if (typeof msg === 'string' && msg.trim()) return msg
    }
    const nested = getFirstErrorMessage(value)
    if (nested) return nested
  }

  return null
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs text-slate-400 font-medium mb-1.5">{children}</label>
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600',
          'focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-colors',
          className
        )}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-white',
          'focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-colors',
          className
        )}
        {...props}
      />
    )
  }
)

Select.displayName = 'Select'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-status-down mt-1">{message}</p>
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5 space-y-4">
      <h3 className="text-sm font-medium text-white border-b border-bg-border pb-3">{title}</h3>
      {children}
    </div>
  )
}

export default function ApiFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()

  const { data: existing } = useConfig(Number(id))
  const createMutation = useCreateConfig()
  const updateMutation = useUpdateConfig(Number(id))
  const { data: companies } = useCompanies()

  const {
    register,
    handleSubmit,
    watch,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      httpMethod: 'GET',
      companyId: 0,
      intervalSeconds: 60,
      timeoutSeconds: 10,
      enabled: true,
      authType: 'NONE',
      notificationDelayMinutes: 0,
      validationRules: [],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'validationRules' })
  const authType = watch('authType')
  const httpMethod = watch('httpMethod')
  const watchedRules = watch('validationRules')
  const credential = existing?.credential

  const tokenExpiresLabel = credential?.tokenExpiresAt
    ? new Date(credential.tokenExpiresAt).toLocaleString('pt-BR')
    : null

  useEffect(() => {
    if (existing && isEdit) {
      const credential = existing.credential

      reset({
        name: existing.name,
        companyId: existing.company?.id ?? 0,
        url: existing.url,
        httpMethod: existing.httpMethod,
        intervalSeconds: existing.intervalSeconds,
        timeoutSeconds: existing.timeoutSeconds,
        enabled: existing.enabled,
        authType: existing.authType,
        description: existing.description ?? '',
        alertEmail: existing.alertEmail ?? '',
        alertWebhookUrl: existing.alertWebhookUrl ?? '',
        notificationDelayMinutes: existing.notificationDelayMinutes ?? 0,
        credUsername: credential?.username ?? '',
        credPassword: '',
        credToken: '',
        credApiKey: '',
        credApiKeyHeader: credential?.apiKeyHeader ?? '',
        credClientId: credential?.clientId ?? '',
        credClientSecret: '',
        credTokenUrl: credential?.tokenUrl ?? '',
        credScope: credential?.scope ?? '',
        validationRules: existing.validationRules ?? [],
      })
    }
  }, [existing, isEdit, reset])

  const onSubmit = async (values: FormValues) => {
    const isPing = values.httpMethod === 'PING'
    const existingAuthType = existing?.authType ?? 'NONE'
    const existingCredential = existing?.credential
    const credUsername = values.credUsername?.trim() || undefined
    const credPassword = values.credPassword?.trim() || undefined
    const credToken = values.credToken?.trim() || undefined
    const credApiKey = values.credApiKey?.trim() || undefined
    const credApiKeyHeader = values.credApiKeyHeader?.trim() || undefined
    const credClientId = values.credClientId?.trim() || undefined
    const credClientSecret = values.credClientSecret?.trim() || undefined
    const credTokenUrl = values.credTokenUrl?.trim() || undefined
    const credScope = values.credScope?.trim() || undefined

    const hasSecretByType =
      values.authType === 'BASIC'
        ? Boolean(credPassword)
        : values.authType === 'BEARER'
          ? Boolean(credToken)
          : values.authType === 'API_KEY'
            ? Boolean(credApiKey)
            : values.authType === 'OAUTH2'
              ? Boolean(credClientSecret)
              : false

    const isAuthTypeChanged = isEdit && !isPing && values.authType !== existingAuthType

    const nonSecretChangedWithoutSecret =
      isEdit &&
      !isPing &&
      !isAuthTypeChanged &&
      !hasSecretByType &&
      (
        (values.authType === 'BASIC' && (credUsername ?? '') !== (existingCredential?.username ?? '')) ||
        (values.authType === 'API_KEY' && (credApiKeyHeader ?? '') !== (existingCredential?.apiKeyHeader ?? '')) ||
        (
          values.authType === 'OAUTH2' &&
          (
            (credClientId ?? '') !== (existingCredential?.clientId ?? '') ||
            (credTokenUrl ?? '') !== (existingCredential?.tokenUrl ?? '') ||
            (credScope ?? '') !== (existingCredential?.scope ?? '')
          )
        )
      )

    if (!isPing && values.authType === 'BASIC') {
      const mustRequireBasicPassword = !isEdit || isAuthTypeChanged || Boolean(credPassword)
      if (mustRequireBasicPassword && (!credUsername || !credPassword)) {
        alert('Para Basic Auth, informe usuario e senha.')
        return
      }
    }

    if (!isPing && (!isEdit || isAuthTypeChanged) && values.authType === 'BEARER' && !credToken) {
      alert('Para Bearer, informe o token.')
      return
    }

    if (!isPing && (!isEdit || isAuthTypeChanged) && values.authType === 'API_KEY' && !credApiKey) {
      alert('Para API Key, informe a chave.')
      return
    }

    if (!isPing && (!isEdit || isAuthTypeChanged) && values.authType === 'OAUTH2' && (!credClientId || !credClientSecret || !credTokenUrl)) {
      alert('Para OAuth2, informe Client ID, Client Secret e Token URL.')
      return
    }

    if (nonSecretChangedWithoutSecret) {
      alert('Para alterar dados de autenticação sem perder o segredo atual, informe também o segredo (senha/token/chave/secret).')
      return
    }

    const shouldSendCredential =
      !isPing &&
      values.authType !== 'NONE' &&
      (
        !isEdit ||
        isAuthTypeChanged ||
        hasSecretByType
      )

    const payload = {
      name: values.name,
      companyId: values.companyId,
      url: values.url.trim(),
      httpMethod: values.httpMethod as HttpMethod,
      intervalSeconds: values.intervalSeconds,
      timeoutSeconds: values.timeoutSeconds,
      enabled: values.enabled,
      authType: (isPing ? 'NONE' : values.authType) as AuthType,
      description: values.description,
      alertEmail: values.alertEmail || undefined,
      alertWebhookUrl: values.alertWebhookUrl || undefined,
      notificationDelayMinutes: values.notificationDelayMinutes,
      requestHeaders: isPing ? undefined : values.requestHeaders,
      requestBody: isPing ? undefined : values.requestBody,
      validationRules: isPing ? undefined : values.validationRules,
      credential:
        shouldSendCredential
          ? {
              authType: values.authType as AuthType,
              username: credUsername,
              password: credPassword,
              token: credToken,
              apiKey: credApiKey,
              apiKeyHeader: credApiKeyHeader,
              clientId: credClientId,
              clientSecret: credClientSecret,
              tokenUrl: credTokenUrl,
              scope: credScope,
            }
          : undefined,
    }

    try {
      if (isEdit) {
        await updateMutation.mutateAsync(payload)
        navigate(`/apis/${id}`)
      } else {
        const created = await createMutation.mutateAsync(payload)
        navigate(`/apis/${created.id}`)
      }
    } catch (err) {
      const responseData = (err as { response?: { data?: unknown } })?.response?.data
      const backendMessage =
        typeof responseData === 'string'
          ? responseData
          : typeof responseData === 'object' && responseData && 'message' in responseData
            ? String((responseData as { message: unknown }).message)
            : null
      const message = backendMessage || (err instanceof Error ? err.message : 'Falha ao salvar a API.')
      alert(message)
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Link
          to={isEdit ? `/apis/${id}` : '/apis'}
          className="p-2 rounded-lg hover:bg-bg-raised text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-700 text-white">{isEdit ? 'Editar API' : 'Nova API'}</h1>
          <p className="text-slate-400 text-sm">
            {isEdit ? 'Atualize as configuracoes de monitoramento' : 'Configure uma nova API para monitorar'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, (formErrors) => {
          const firstError = getFirstErrorMessage(formErrors)
          alert(firstError ?? 'Revise os campos obrigatorios antes de salvar.')
        })}
        className="space-y-5"
      >
        <Section title="Informacoes basicas">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Nome *</Label>
              <Input placeholder="Minha API" {...register('name')} />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label>Metodo HTTP</Label>
              <Select {...register('httpMethod')}>
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'PING'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label>Empresa *</Label>
            <Select {...register('companyId', { valueAsNumber: true })}>
              <option value={0}>Selecione uma empresa</option>
              {companies?.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </Select>
            <FieldError message={errors.companyId?.message} />
            {!companies?.length && (
              <p className="text-xs text-status-down mt-1">
                Nenhuma empresa cadastrada. Acesse a tela de empresas para criar uma antes de salvar esta API.
              </p>
            )}
          </div>
          <div>
            <Label>{httpMethod === 'PING' ? 'IP/Host *' : 'URL *'}</Label>
            <Input
              placeholder={httpMethod === 'PING' ? '8.8.8.8 ou servidor.local' : 'https://api.exemplo.com/health'}
              {...register('url')}
            />
            <FieldError message={errors.url?.message} />
          </div>
          <div>
            <Label>Descricao</Label>
            <Input placeholder="Opcional" {...register('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Intervalo (segundos)</Label>
              <Input type="number" {...register('intervalSeconds', { valueAsNumber: true })} />
              <FieldError message={errors.intervalSeconds?.message} />
            </div>
            <div>
              <Label>Timeout (segundos)</Label>
              <Input type="number" {...register('timeoutSeconds', { valueAsNumber: true })} />
              <FieldError message={errors.timeoutSeconds?.message} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer w-fit">
            <input
              type="checkbox"
              {...register('enabled')}
              className="rounded border-bg-border accent-brand w-4 h-4"
            />
            <span className="text-sm text-slate-300">Ativar monitoramento</span>
          </label>
        </Section>

        <Section title="Autenticacao">
          <div>
            <Label>Tipo de autenticacao</Label>
            <Select {...register('authType')}>
              <option value="NONE">Nenhuma</option>
              <option value="BASIC">Basic Auth</option>
              <option value="BEARER">Bearer Token</option>
              <option value="API_KEY">API Key</option>
              <option value="OAUTH2">OAuth2 (Client Credentials)</option>
            </Select>
          </div>

          {authType === 'BASIC' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Usuario</Label>
                <Input {...register('credUsername')} />
              </div>
              <div>
                <Label>Senha</Label>
                <Input
                  type="password"
                  placeholder={isEdit ? 'Senha já cadastrada, preencha apenas para alterar' : ''}
                  {...register('credPassword')}
                />
                {isEdit && credential?.hasPassword && (
                  <p className="text-xs text-slate-500 mt-1">Senha já cadastrada, preencha apenas para alterar.</p>
                )}
              </div>
            </div>
          )}

          {authType === 'BEARER' && (
            <div className="space-y-1">
              <div>
                <Label>Token</Label>
                <Input
                  type="password"
                  placeholder={isEdit ? 'Token já cadastrado, preencha apenas para alterar' : 'Bearer token...'}
                  {...register('credToken')}
                />
              </div>
              {isEdit && credential?.hasToken && (
                <p className="text-xs text-slate-500">Token já cadastrado, preencha apenas para alterar.</p>
              )}
              {isEdit && tokenExpiresLabel && (
                <p className="text-xs text-slate-500">Expira em: {tokenExpiresLabel}</p>
              )}
            </div>
          )}

          {authType === 'API_KEY' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>API Key</Label>
                <Input
                  type="password"
                  placeholder={isEdit ? 'API Key já cadastrada, preencha apenas para alterar' : ''}
                  {...register('credApiKey')}
                />
                {isEdit && credential?.hasApiKey && (
                  <p className="text-xs text-slate-500 mt-1">API Key já cadastrada, preencha apenas para alterar.</p>
                )}
              </div>
              <div>
                <Label>Header name</Label>
                <Input placeholder="X-Api-Key" {...register('credApiKeyHeader')} />
              </div>
            </div>
          )}

          {authType === 'OAUTH2' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client ID</Label>
                  <Input {...register('credClientId')} />
                </div>
                <div>
                  <Label>Client Secret</Label>
                  <Input
                    type="password"
                    placeholder={isEdit ? 'Client Secret já cadastrado, preencha apenas para alterar' : ''}
                    {...register('credClientSecret')}
                  />
                  {isEdit && credential?.hasClientSecret && (
                    <p className="text-xs text-slate-500 mt-1">Client Secret já cadastrado, preencha apenas para alterar.</p>
                  )}
                </div>
              </div>
              <div>
                <Label>Token URL</Label>
                <Input placeholder="https://auth.exemplo.com/token" {...register('credTokenUrl')} />
              </div>
              <div>
                <Label>Scope (opcional)</Label>
                <Input placeholder="api:read" {...register('credScope')} />
              </div>
            </div>
          )}
        </Section>

        <Section title="Regras de validacao">
          <p className="text-xs text-slate-500 -mt-2">Sem regras: qualquer resposta 2xx e considerada sucesso.</p>
          <div className="space-y-3">
            {fields.map((field, i) => {
              const ruleType = watchedRules?.[i]?.ruleType
              return (
                <div key={field.id} className="card-raised p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Select className="w-40" {...register(`validationRules.${i}.ruleType`)}>
                      <option value="STATUS_CODE">Status HTTP</option>
                      <option value="JSON_BODY">JSON Body</option>
                      <option value="LATENCY">Latencia</option>
                    </Select>
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="p-1.5 rounded hover:bg-status-down/10 text-slate-500 hover:text-status-down transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {ruleType === 'STATUS_CODE' && (
                    <div>
                      <Label>Status esperado</Label>
                      <Input
                        type="number"
                        placeholder="200"
                        {...register(`validationRules.${i}.expectedStatus`, { valueAsNumber: true })}
                      />
                    </div>
                  )}
                  {ruleType === 'JSON_BODY' && (
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label>JSONPath</Label>
                        <Input placeholder="$.status" {...register(`validationRules.${i}.jsonPath`)} />
                      </div>
                      <div>
                        <Label>Operador</Label>
                        <Select {...register(`validationRules.${i}.operator`)}>
                          {['EQUALS', 'NOT_EQUALS', 'CONTAINS', 'NOT_CONTAINS', 'GT', 'LT', 'GTE', 'LTE'].map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <Label>Valor esperado</Label>
                        <Input placeholder="ok" {...register(`validationRules.${i}.expectedValue`)} />
                      </div>
                    </div>
                  )}
                  {ruleType === 'LATENCY' && (
                    <div>
                      <Label>Latencia maxima (ms)</Label>
                      <Input
                        type="number"
                        placeholder="500"
                        {...register(`validationRules.${i}.maxLatencyMs`, { valueAsNumber: true })}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => append({ ruleType: 'STATUS_CODE' as RuleType, expectedStatus: 200 })}
            className="flex items-center gap-2 text-xs text-brand hover:underline"
          >
            <Plus size={13} /> Adicionar regra
          </button>
        </Section>

        <Section title="Alertas">
          <div>
            <Label>Atraso da notificacao (minutos)</Label>
            <Input type="number" min={0} max={1440} {...register('notificationDelayMinutes', { valueAsNumber: true })} />
            <FieldError message={errors.notificationDelayMinutes?.message} />
            <p className="text-xs text-slate-500 mt-1">Use 0 para notificar assim que o servico cair.</p>
          </div>
          <div>
            <Label>E-mail de alerta</Label>
            <Input type="email" placeholder="ops@empresa.com" {...register('alertEmail')} />
            <FieldError message={errors.alertEmail?.message} />
            <p className="text-xs text-slate-500 mt-1">Opcional. Os e-mails da empresa tambem recebem notificacoes.</p>
          </div>
          <div>
            <Label>Webhook URL</Label>
            <Input placeholder="https://hooks.exemplo.com/..." {...register('alertWebhookUrl')} />
            <FieldError message={errors.alertWebhookUrl?.message} />
          </div>
        </Section>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to={isEdit ? `/apis/${id}` : '/apis'}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !companies?.length}
            className="flex items-center gap-2 bg-brand text-bg-base px-5 py-2 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors disabled:opacity-50"
          >
            {isSubmitting && <Spinner className="w-3.5 h-3.5" />}
            {isEdit ? 'Salvar alteracoes' : 'Criar API'}
          </button>
        </div>
      </form>
    </div>
  )
}
