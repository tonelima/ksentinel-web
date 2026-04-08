import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn('w-5 h-5 rounded-full border-2 border-bg-border border-t-brand animate-spin', className)} />
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner className="w-8 h-8" />
    </div>
  )
}

interface EmptyProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
}

export function Empty({ icon: Icon, title, description, action }: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-xl bg-bg-raised border border-bg-border flex items-center justify-center mb-4">
        <Icon size={20} className="text-slate-500" />
      </div>
      <p className="text-white font-medium mb-1">{title}</p>
      {description && <p className="text-slate-500 text-sm mb-4">{description}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <p className="text-status-down font-medium mb-1">Erro ao carregar</p>
        <p className="text-slate-500 text-sm">{message}</p>
      </div>
    </div>
  )
}
