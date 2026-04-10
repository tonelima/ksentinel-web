import axios from 'axios'
import type {
  ApiConfig,
  ApiConfigRequest,
  MonitoringResult,
  ApiMetrics,
  Dashboard,
  Page,
  Company,
  CompanyRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  User,
} from '@/types'

type ApiAuthRuntimeConfig = {
  getToken: () => string | null
  onUnauthorized: () => void | Promise<void>
}

const authRuntime: ApiAuthRuntimeConfig = {
  getToken: () => null,
  onUnauthorized: () => {},
}

export const configureApiAuth = (config: Partial<ApiAuthRuntimeConfig>) => {
  if (config.getToken) authRuntime.getToken = config.getToken
  if (config.onUnauthorized) authRuntime.onUnauthorized = config.onUnauthorized
}

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = authRuntime.getToken()

  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  } else if (config.headers) {
    config.headers.Authorization = undefined
  }

  return config
})

let handlingUnauthorized = false

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status
    const requestUrl = String(error?.config?.url ?? '')
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthEndpoint && !handlingUnauthorized) {
      handlingUnauthorized = true
      try {
        await authRuntime.onUnauthorized()
      } finally {
        handlingUnauthorized = false
      }
    }

    return Promise.reject(error)
  }
)

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<RegisterResponse>('/auth/register', data).then(r => r.data),

  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then(r => r.data),

  me: () =>
    api.get<User>('/auth/me').then(r => r.data),
}

export const configsApi = {
  list: (companyId?: number) =>
    api.get<ApiConfig[]>('/configs', { params: companyId ? { companyId } : undefined }).then(r => r.data),

  get: (id: number) =>
    api.get<ApiConfig>(`/configs/${id}`).then(r => r.data),

  create: (data: ApiConfigRequest) =>
    api.post<ApiConfig>('/configs', data).then(r => r.data),

  update: (id: number, data: ApiConfigRequest) =>
    api.put<ApiConfig>(`/configs/${id}`, data).then(r => r.data),

  remove: (id: number) =>
    api.delete(`/configs/${id}`),

  toggle: (id: number) =>
    api.patch<ApiConfig>(`/configs/${id}/toggle`).then(r => r.data),
}

export const companiesApi = {
  list: () =>
    api.get<Company[]>('/companies').then(r => r.data),

  create: (data: CompanyRequest) =>
    api.post<Company>('/companies', data).then(r => r.data),

  update: (id: number, data: CompanyRequest) =>
    api.put<Company>(`/companies/${id}`, data).then(r => r.data),

  remove: (id: number) =>
    api.delete(`/companies/${id}`),
}

export const resultsApi = {
  list: (configId: number, page = 0, size = 20) =>
    api.get<Page<MonitoringResult>>('/results', {
      params: { configId, page, size },
    }).then(r => r.data),
}

export const metricsApi = {
  get: (configId: number) =>
    api.get<ApiMetrics>('/metrics', {
      params: { configId },
    }).then(r => r.data),
}

export const dashboardApi = {
  get: () =>
    api.get<Dashboard>('/dashboard').then(r => r.data),
}
