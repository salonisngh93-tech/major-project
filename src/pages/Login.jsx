import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const redirectTo = location.state?.from || '/'

  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await login(form)
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate(res.role === 'admin' ? '/admin' : redirectTo)
  }

  return (
    <div className="auth">
      <div className="auth__panel">
        <div className="auth__brand">
          <span className="brand__mark">◆</span>
          <span className="brand__text">
            Ruby<span className="brand__accent">Jewels</span>
          </span>
        </div>
        <h1 className="auth__title">Welcome back</h1>
        <p className="auth__sub">Sign in to complete your purchase.</p>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={submit} className="form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              className="input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              className="input"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </label>
          <button
            type="submit"
            className="btn btn--solid btn--lg btn--block"
            disabled={busy}
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth__switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
