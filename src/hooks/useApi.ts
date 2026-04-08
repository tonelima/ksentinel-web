import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { configsApi, resultsApi, metricsApi, dashboardApi, companiesApi } from '@/services/api'
import type { ApiConfigRequest, CompanyRequest } from '@/types'

export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get })

export const useConfigs = (companyId?: number) =>
  useQuery({
    queryKey: ['configs', { companyId: companyId ?? 'all' }],
    queryFn: () => configsApi.list(companyId),
  })

export const useConfig = (id: number) =>
  useQuery({ queryKey: ['configs', id], queryFn: () => configsApi.get(id), enabled: !!id })

export const useCreateConfig = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ApiConfigRequest) => configsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['configs'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export const useUpdateConfig = (id: number) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ApiConfigRequest) => configsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['configs'] })
      qc.invalidateQueries({ queryKey: ['configs', id] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export const useDeleteConfig = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => configsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['configs'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export const useToggleConfig = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => configsApi.toggle(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['configs'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useCompanies = () =>
  useQuery({ queryKey: ['companies'], queryFn: companiesApi.list })

export const useCreateCompany = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CompanyRequest) => companiesApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['companies'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useUpdateCompany = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CompanyRequest }) => companiesApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['companies'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['configs'] })
    },
  })
}

export const useDeleteCompany = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => companiesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['companies'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['configs'] })
    },
  })
}

export const useResults = (configId: number, page = 0) =>
  useQuery({
    queryKey: ['results', configId, page],
    queryFn: () => resultsApi.list(configId, page),
    enabled: !!configId,
  })

export const useMetrics = (configId: number, enabled = true) =>
  useQuery({
    queryKey: ['metrics', configId],
    queryFn: () => metricsApi.get(configId),
    enabled: !!configId && enabled,
    retry: false,
  })
