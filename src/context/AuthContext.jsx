import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, setToken, getToken } from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  // On load, restore the session from a stored token (if any).
  useEffect(() => {
    const token = getToken()
    if (!token) {
      setReady(true)
      return
    }
    api
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setToken(null))
      .finally(() => setReady(true))
  }, [])

  async function login({ email, password }) {
    try {
      const { token, user } = await api.login({ email, password })
      setToken(token)
      setUser(user)
      return { ok: true, role: user.role }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }

  async function register({ name, email, password }) {
    try {
      const { token, user } = await api.register({ name, email, password })
      setToken(token)
      setUser(user)
      return { ok: true, role: user.role }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
