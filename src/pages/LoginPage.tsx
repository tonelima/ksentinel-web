import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Activity } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

type LoginLocationState = {
  message?: string
  from?: string
}

const getFriendlyError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const apiMessage = error.response?.data?.message
    if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage
    if (error.response?.status === 401) return 'Email ou senha invalidos.'
  }

  return 'Nao foi possivel entrar agora. Tente novamente.'
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = (location.state ?? {}) as LoginLocationState

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password.trim()) {
      setError('Preencha email e senha para continuar.')
      return
    }

    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate(locationState.from ?? '/', { replace: true })
    } catch (submitError) {
      setError(getFriendlyError(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="w-full max-w-md card p-6 sm:p-7">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
            <Activity size={15} className="text-bg-base" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-display text-lg text-white leading-none">KSentinel</p>
            <p className="text-xs text-slate-400 mt-1">Acesse sua conta</p>
          </div>
        </div>

        {locationState.message && (
          <div className="mb-4 rounded-lg border border-brand/20 bg-brand/10 px-3 py-2 text-sm text-brand">
            {locationState.message}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-status-down/30 bg-status-down/10 px-3 py-2 text-sm text-status-down">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              placeholder="usuario@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              placeholder="Sua senha"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand text-bg-base px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-5 text-sm text-slate-400">
          Ainda nao tem conta?{' '}
          <Link to="/register" className="text-brand hover:text-brand-dim transition-colors font-medium">
            Criar cadastro
          </Link>
        </p>
      </div>
    </div>
  )
}
