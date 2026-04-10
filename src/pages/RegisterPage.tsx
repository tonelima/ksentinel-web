import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Activity } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const getFriendlyError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const errors = error.response?.data?.properties?.errors
    if (errors && typeof errors === 'object') {
      const firstMessage = Object.values(errors).find((value) => typeof value === 'string' && value.trim())
      if (typeof firstMessage === 'string') return firstMessage
    }

    const detail = error.response?.data?.detail
    if (typeof detail === 'string' && detail.trim()) return detail

    const apiMessage = error.response?.data?.message
    if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage
  }

  return 'Nao foi possivel criar sua conta agora. Tente novamente.'
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [smtpHost, setSmtpHost] = useState('')
  const [smtpPort, setSmtpPort] = useState('587')
  const [smtpUsername, setSmtpUsername] = useState('')
  const [smtpPassword, setSmtpPassword] = useState('')
  const [smtpFromEmail, setSmtpFromEmail] = useState('')
  const [smtpAuth, setSmtpAuth] = useState(true)
  const [smtpStarttls, setSmtpStarttls] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Preencha todos os campos para continuar.')
      return
    }

    if (password !== confirmPassword) {
      setError('A confirmacao de senha precisa ser igual a senha.')
      return
    }

    if (password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres.')
      return
    }

    const shouldConfigureSmtp = Boolean(smtpHost.trim())
    const parsedSmtpPort = Number(smtpPort)

    if (shouldConfigureSmtp && (!Number.isInteger(parsedSmtpPort) || parsedSmtpPort < 1 || parsedSmtpPort > 65535)) {
      setError('Informe uma porta SMTP valida.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        smtpSettings: shouldConfigureSmtp
          ? {
              host: smtpHost.trim(),
              port: parsedSmtpPort,
              username: smtpUsername.trim() || undefined,
              password: smtpPassword || undefined,
              fromEmail: smtpFromEmail.trim() || undefined,
              auth: smtpAuth,
              starttls: smtpStarttls,
            }
          : undefined,
      })

      navigate('/login', {
        replace: true,
        state: {
          message: 'Cadastro criado com sucesso. Faca login para continuar.',
          email: email.trim(),
        },
      })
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
            <p className="text-xs text-slate-400 mt-1">Crie sua conta</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-status-down/30 bg-status-down/10 px-3 py-2 text-sm text-status-down">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
              Nome
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              placeholder="Seu nome"
            />
          </div>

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
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              placeholder="Crie uma senha"
            />
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
              Confirmar senha
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              placeholder="Repita a senha"
            />
          </div>

          <div className="border-t border-bg-border pt-4 space-y-3">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">SMTP para notificacoes</p>
              <p className="text-xs text-slate-500 mt-1">Opcional. Pode ser preenchido agora para enviar alertas pelo e-mail deste usuario.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr,96px] gap-3">
              <div>
                <label htmlFor="smtp-host" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
                  Host SMTP
                </label>
                <input
                  id="smtp-host"
                  type="text"
                  value={smtpHost}
                  onChange={(event) => setSmtpHost(event.target.value)}
                  className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="smtp.gmail.com"
                />
              </div>
              <div>
                <label htmlFor="smtp-port" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
                  Porta
                </label>
                <input
                  id="smtp-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={smtpPort}
                  onChange={(event) => setSmtpPort(event.target.value)}
                  className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
            </div>

            <div>
              <label htmlFor="smtp-username" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
                Usuario SMTP
              </label>
              <input
                id="smtp-username"
                type="text"
                autoComplete="username"
                value={smtpUsername}
                onChange={(event) => setSmtpUsername(event.target.value)}
                className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                placeholder="usuario@email.com"
              />
            </div>

            <div>
              <label htmlFor="smtp-password" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
                Senha SMTP
              </label>
              <input
                id="smtp-password"
                type="password"
                autoComplete="new-password"
                value={smtpPassword}
                onChange={(event) => setSmtpPassword(event.target.value)}
                className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                placeholder="Senha ou app password"
              />
            </div>

            <div>
              <label htmlFor="smtp-from-email" className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">
                Remetente
              </label>
              <input
                id="smtp-from-email"
                type="email"
                value={smtpFromEmail}
                onChange={(event) => setSmtpFromEmail(event.target.value)}
                className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                placeholder="alertas@empresa.com"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smtpAuth}
                  onChange={(event) => setSmtpAuth(event.target.checked)}
                  className="rounded border-bg-border accent-brand w-4 h-4"
                />
                Usar autenticacao
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smtpStarttls}
                  onChange={(event) => setSmtpStarttls(event.target.checked)}
                  className="rounded border-bg-border accent-brand w-4 h-4"
                />
                Usar STARTTLS
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand text-bg-base px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-dim transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="mt-5 text-sm text-slate-400">
          Ja possui conta?{' '}
          <Link to="/login" className="text-brand hover:text-brand-dim transition-colors font-medium">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
