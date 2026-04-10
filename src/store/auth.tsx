import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authApi, configureApiAuth } from '@/services/api'
import type { LoginRequest, RegisterRequest, User } from '@/types'

const TOKEN_STORAGE_KEY = 'ksentinel.token'
const USER_STORAGE_KEY = 'ksentinel.user'

type AuthContextValue = {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginRequest) => Promise<User>
  register: (data: RegisterRequest) => Promise<User>
  logout: (options?: { redirectToLogin?: boolean }) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const readStorageToken = () => localStorage.getItem(TOKEN_STORAGE_KEY)

const readStorageUser = (): User | null => {
  const raw = localStorage.getItem(USER_STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

const persistSession = (token: string, user: User) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

const clearPersistedSession = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => readStorageToken())
  const [user, setUser] = useState<User | null>(() => readStorageUser())
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(readStorageToken()))

  const logout = useCallback((options?: { redirectToLogin?: boolean }) => {
    const redirectToLogin = options?.redirectToLogin ?? true

    clearPersistedSession()
    setToken(null)
    setUser(null)
    queryClient.clear()

    if (redirectToLogin && window.location.pathname !== '/login') {
      window.location.assign('/login')
    }
  }, [queryClient])

  useEffect(() => {
    configureApiAuth({
      getToken: readStorageToken,
      onUnauthorized: () => logout(),
    })
  }, [logout])

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = readStorageToken()
      if (!storedToken) {
        setIsLoading(false)
        return
      }

      try {
        const me = await authApi.me()
        setToken(storedToken)
        setUser(me)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me))
      } catch {
        logout({ redirectToLogin: false })
      } finally {
        setIsLoading(false)
      }
    }

    bootstrap()
  }, [logout])

  const login = useCallback(async (data: LoginRequest) => {
    const response = await authApi.login(data)
    persistSession(response.token, response.user)
    setToken(response.token)
    setUser(response.user)
    return response.user
  }, [])

  const register = useCallback(async (data: RegisterRequest) => {
    const createdUser = await authApi.register(data)
    return createdUser
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated: Boolean(token),
    isLoading,
    login,
    register,
    logout,
  }), [isLoading, login, logout, token, user, register])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
