import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import DashboardPage from '@/pages/DashboardPage'
import ApiListPage from '@/pages/ApiListPage'
import ApiDetailPage from '@/pages/ApiDetailPage'
import ApiFormPage from '@/pages/ApiFormPage'
import CompaniesPage from '@/pages/CompaniesPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import { AuthProvider } from '@/store/auth'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import PublicOnlyRoute from '@/components/auth/PublicOnlyRoute'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="apis" element={<ApiListPage />} />
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="apis/new" element={<ApiFormPage />} />
              <Route path="apis/:id" element={<ApiDetailPage />} />
              <Route path="apis/:id/edit" element={<ApiFormPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
