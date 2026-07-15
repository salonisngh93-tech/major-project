import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useStore } from '../context/StoreContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cartCount } = useStore()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="brand" aria-label="Ruby Jewels home">
          <span className="brand__mark">◆</span>
          <span className="brand__text">
            Ruby<span className="brand__accent">Jewels</span>
          </span>
        </Link>

        <nav className="nav__links">
          <NavLink to="/" end className="nav__link">
            Collection
          </NavLink>
          {user && (
            <NavLink to="/orders" className="nav__link">
              Orders
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav__link">
              Manage
            </NavLink>
          )}
        </nav>

        <div className="nav__actions">
          <Link to="/cart" className="cart-btn" aria-label="View cart">
            <span className="cart-btn__icon">🛍</span>
            {cartCount > 0 && <span className="cart-btn__badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="nav__user">
              <span className="nav__greeting">
                {user.role === 'admin' ? '★ ' : ''}
                {user.name.split(' ')[0]}
              </span>
              <button className="btn btn--ghost btn--sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn--solid btn--sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
