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
} from '@/types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  auth: {
    username: import.meta.env.VITE_API_USER ?? 'admin',
    password: import.meta.env.VITE_API_PASS ?? 'admin123',
  },
})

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
