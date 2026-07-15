import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    const res = await register({
      name: form.name,
      email: form.email,
      password: form.password
    })
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate('/')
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
        <h1 className="auth__title">Create your account</h1>
        <p className="auth__sub">Join us to purchase and track your pieces.</p>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={submit} className="form">
          <label className="field">
            <span>Full name</span>
            <input
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jane Doe"
            />
          </label>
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
          <div className="form__row">
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                className="input"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
              />
            </label>
            <label className="field">
              <span>Confirm</span>
              <input
                type="password"
                className="input"
                required
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                placeholder="Repeat password"
              />
            </label>
          </div>
          <button
            type="submit"
            className="btn btn--solid btn--lg btn--block"
            disabled={busy}
          >
            {busy ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <p className="auth__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
