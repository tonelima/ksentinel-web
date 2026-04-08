import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import DashboardPage from '@/pages/DashboardPage'
import ApiListPage from '@/pages/ApiListPage'
import ApiDetailPage from '@/pages/ApiDetailPage'
import ApiFormPage from '@/pages/ApiFormPage'
import CompaniesPage from '@/pages/CompaniesPage'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="apis" element={<ApiListPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="apis/new" element={<ApiFormPage />} />
          <Route path="apis/:id" element={<ApiDetailPage />} />
          <Route path="apis/:id/edit" element={<ApiFormPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
