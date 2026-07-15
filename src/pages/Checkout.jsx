import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPrice } from '../utils/format.js'
import Invoice from '../components/Invoice.jsx'

export default function Checkout() {
  const { cartDetailed, cartTotal, placeOrder } = useStore()
  const { user } = useAuth()
  const [shipping, setShipping] = useState({
    address: '',
    city: '',
    zip: '',
    phone: ''
  })
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setPlacing(true)
    try {
      const placed = await placeOrder(shipping)
      setOrder(placed)
    } catch (err) {
      setError(err.message)
    } finally {
      setPlacing(false)
    }
  }

  if (order) {
    return (
      <div className="page narrow">
        <div className="confirm">
          <div className="confirm__check">✓</div>
          <h1>Order confirmed</h1>
          <p className="confirm__id">Invoice {order.invoice_no}</p>
          <p>
            Thank you, {order.buyer_name.split(' ')[0]}. A confirmation and your
            invoice have been generated below.
          </p>
        </div>

        <Invoice order={order} />

        <div className="confirm__actions">
          <button className="btn btn--solid btn--lg" onClick={() => window.print()}>
            🖨 Print / Download Invoice
          </button>
          <Link to="/orders" className="btn btn--ghost btn--lg">
            View my orders
          </Link>
          <Link to="/" className="btn btn--ghost btn--lg">
            Continue shopping
          </Link>
        </div>
      </div>
    )
  }

  if (cartDetailed.length === 0) {
    return (
      <div className="page narrow center">
        <div className="empty-state">
          <h2>Nothing to check out</h2>
          <Link to="/" className="btn btn--solid">
            Browse the collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">Checkout</h1>
      <div className="cart">
        <form className="checkout-form" onSubmit={submit}>
          <h3>Shipping details</h3>
          <label className="field">
            <span>Street address</span>
            <input
              className="input"
              required
              value={shipping.address}
              onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
            />
          </label>
          <div className="form__row">
            <label className="field">
              <span>City</span>
              <input
                className="input"
                required
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Postal code</span>
              <input
                className="input"
                required
                value={shipping.zip}
                onChange={(e) => setShipping({ ...shipping, zip: e.target.value })}
              />
            </label>
          </div>
          <label className="field">
            <span>Phone</span>
            <input
              className="input"
              required
              value={shipping.phone}
              onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
            />
          </label>

          <h3>Payment</h3>
          <div className="pay-note">
            This is a demo checkout — no real payment is processed.
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <button
            type="submit"
            className="btn btn--solid btn--lg btn--block"
            disabled={placing}
          >
            {placing ? 'Placing order…' : `Place Order · ${formatPrice(cartTotal)}`}
          </button>
        </form>

        <aside className="summary">
          <h3>Your order</h3>
          {cartDetailed.map((item) => (
            <div className="summary__item" key={item.id}>
              <span>
                {item.name} × {item.qty}
              </span>
              <span>{formatPrice(item.lineTotal)}</span>
            </div>
          ))}
          <div className="summary__total">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
