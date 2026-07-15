import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPrice } from '../utils/format.js'
import { onImageError } from '../utils/imageFallback.js'

export default function Cart() {
  const { cartDetailed, cartTotal, setCartQty, removeFromCart } = useStore()
  const { user } = useAuth()
  const navigate = useNavigate()

  function goCheckout() {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } })
    } else {
      navigate('/checkout')
    }
  }

  if (cartDetailed.length === 0) {
    return (
      <div className="page narrow center">
        <div className="empty-state">
          <span className="empty-state__icon">🛍</span>
          <h2>Your bag is empty</h2>
          <p>Discover something that catches the light.</p>
          <Link to="/" className="btn btn--solid">
            Browse the collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">Your Bag</h1>
      <div className="cart">
        <div className="cart__items">
          {cartDetailed.map((item) => (
            <div className="cart-row" key={item.id}>
              <img
                className="cart-row__img"
                src={item.image}
                alt={item.name}
                onError={onImageError}
              />
              <div className="cart-row__info">
                <Link to={`/product/${item.id}`} className="cart-row__name">
                  {item.name}
                </Link>
                <span className="cart-row__meta">
                  {item.metal} · {item.gemstone}
                </span>
                <button
                  className="link-danger"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
              <div className="qty qty--sm">
                <button onClick={() => setCartQty(item.id, item.qty - 1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => setCartQty(item.id, item.qty + 1)}>+</button>
              </div>
              <div className="cart-row__price">{formatPrice(item.lineTotal)}</div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Order Summary</h3>
          <div className="summary__line">
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
          <div className="summary__line">
            <span>Shipping</span>
            <span>Complimentary</span>
          </div>
          <div className="summary__total">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
          <button className="btn btn--solid btn--lg btn--block" onClick={goCheckout}>
            {user ? 'Proceed to Checkout' : 'Sign in to Purchase'}
          </button>
          {!user && (
            <p className="summary__note">
              You can browse freely — an account is only needed to buy.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
