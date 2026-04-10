import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Radio, Plus, Activity, Building2, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/apis',      icon: Radio,           label: 'APIs' },
  { to: '/companies', icon: Building2,       label: 'Empresas' },
]

export default function Layout() {
  const location = useLocation()
  const { user, logout } = useAuth()

  return (
    <div className="flex h-screen bg-bg-base overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex flex-col border-r border-bg-border bg-bg-surface shrink-0">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-bg-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center">
              <Activity size={14} className="text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-display font-700 text-white tracking-tight text-lg">
              KSentinel
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 flex flex-col gap-1">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-brand/10 text-brand'
                  : 'text-slate-400 hover:text-white hover:bg-bg-raised'
              )}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-bg-border space-y-3">
          <div className="card-raised p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Usuario</p>
            <p className="text-sm text-white truncate">{user?.name || user?.email}</p>
            {user?.name && (
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            )}
            <button
              onClick={() => logout()}
              className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-bg-border text-slate-300 hover:text-white hover:bg-bg-border transition-colors"
            >
              <LogOut size={14} />
              Sair
            </button>
          </div>

          <NavLink
            to="/apis/new"
            className={cn(
              'flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-all',
              location.pathname === '/apis/new'
                ? 'bg-brand text-bg-base'
                : 'bg-brand/10 text-brand hover:bg-brand hover:text-bg-base'
            )}
          >
            <Plus size={15} strokeWidth={2.5} />
            Nova API
          </NavLink>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
