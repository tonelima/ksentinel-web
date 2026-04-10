export type AuthType = 'NONE' | 'BASIC' | 'BEARER' | 'API_KEY' | 'OAUTH2'
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'PING'
export type MonitoringStatus = 'UP' | 'DOWN' | 'DEGRADED' | 'TIMEOUT' | 'UNKNOWN'
export type RuleType = 'STATUS_CODE' | 'JSON_BODY' | 'LATENCY'

export interface Company {
  id: number
  name: string
  description?: string | null
  notificationEmails?: string[]
  createdAt: string
  updatedAt: string
}

export interface SmtpSettings {
  host?: string | null
  port?: number | null
  username?: string | null
  fromEmail?: string | null
  auth?: boolean | null
  starttls?: boolean | null
  configured?: boolean
}

export interface SmtpSettingsRequest {
  host?: string
  port?: number
  username?: string
  password?: string
  fromEmail?: string
  auth?: boolean
  starttls?: boolean
}

export interface User {
  id: number
  name: string
  email: string
  smtpSettings?: SmtpSettings | null
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  smtpSettings?: SmtpSettingsRequest
}

export type RegisterResponse = User

export interface CompanyRequest {
  name: string
  description?: string
  notificationEmails?: string[]
}

export interface ApiCompanyRef {
  id: number
  name: string
}

export interface ValidationRule {
  id?: number
  ruleType: RuleType
  jsonPath?: string
  operator?: string
  expectedValue?: string
  maxLatencyMs?: number
  expectedStatus?: number
  description?: string
}

export interface AuthCredentialRequest {
  authType: AuthType
  username?: string
  password?: string
  token?: string
  apiKey?: string
  apiKeyHeader?: string
  apiKeyAsQueryParam?: boolean
  clientId?: string
  clientSecret?: string
  tokenUrl?: string
  scope?: string
}

export interface AuthCredentialResponse {
  id?: number
  authType: AuthType
  username?: string
  apiKeyHeader?: string
  apiKeyAsQueryParam?: boolean
  clientId?: string
  tokenUrl?: string
  scope?: string
  hasPassword?: boolean
  hasToken?: boolean
  hasApiKey?: boolean
  hasClientSecret?: boolean
  tokenExpiresAt?: string
}

export interface ApiConfig {
  id: number
  name: string
  company?: ApiCompanyRef | null
  url: string
  httpMethod: HttpMethod
  intervalSeconds: number
  timeoutSeconds: number
  enabled: boolean
  authType: AuthType
  alertEmail?: string
  alertWebhookUrl?: string
  notificationDelayMinutes?: number
  description?: string
  consecutiveFailures: number
  lastCheckedAt?: string
  createdAt: string
  updatedAt: string
  credential?: AuthCredentialResponse
  validationRules?: ValidationRule[]
}

export interface ApiConfigRequest {
  name: string
  companyId: number
  url: string
  httpMethod: HttpMethod
  intervalSeconds: number
  timeoutSeconds: number
  enabled: boolean
  authType: AuthType
  requestHeaders?: string
  requestBody?: string
  alertEmail?: string
  alertWebhookUrl?: string
  notificationDelayMinutes?: number
  description?: string
  credential?: AuthCredentialRequest
  validationRules?: ValidationRule[]
}

export interface MonitoringResult {
  id: number
  apiConfigId: number
  apiConfigName: string
  status: MonitoringStatus
  httpStatus?: number
  latencyMs?: number
  errorMessage?: string
  validationDetails?: string
  checkedAt: string
}

export interface ApiMetrics {
  configId: number
  periodHours: number
  totalChecks: number
  successCount: number
  failureCount: number
  uptimePercent: number
  avgLatencyMs: number
}

export interface Dashboard {
  totalApis: number
  enabledApis: number
  downApis: number
  activeTasks?: number
  configs: ApiConfig[]
  companies?: CompanyDashboardGroup[]
}

export interface CompanyDashboardGroup {
  companyId: number
  companyName: string
  totalApis: number
  enabledApis: number
  downApis: number
  configs: ApiConfig[]
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
