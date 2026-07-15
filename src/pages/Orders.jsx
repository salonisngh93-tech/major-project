import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPrice, formatDateTime } from '../utils/format.js'
import Invoice from '../components/Invoice.jsx'

// "Current" = still in progress; "Past" = finished or cancelled.
const ACTIVE = ['confirmed', 'shipped']
const PAST = ['delivered', 'cancelled']

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'current', label: 'Current' },
  { key: 'past', label: 'Past' }
]

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    let active = true
    api
      .listOrders()
      .then((data) => active && setOrders(data))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const visible = useMemo(() => {
    if (filter === 'current') return orders.filter((o) => ACTIVE.includes(o.status))
    if (filter === 'past') return orders.filter((o) => PAST.includes(o.status))
    return orders
  }, [orders, filter])

  function printInvoice(id) {
    setOpenId(id)
    // Wait for the invoice to render before opening the print dialog.
    setTimeout(() => window.print(), 60)
  }

  if (loading) {
    return (
      <div className="page narrow center">
        <p className="empty">Loading your orders…</p>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">{user?.role === 'admin' ? 'All Orders' : 'My Orders'}</h1>

      {error && <div className="alert alert--error">{error}</div>}

      {orders.length === 0 ? (
        <div className="empty-state center-block">
          <span className="empty-state__icon">🧾</span>
          <h2>No orders yet</h2>
          <p>When you buy a piece, your order and invoice will appear here.</p>
          <Link to="/" className="btn btn--solid">
            Browse the collection
          </Link>
        </div>
      ) : (
        <>
          <div className="chips">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`chip ${filter === f.key ? 'chip--active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="empty">No {filter} orders.</p>
          ) : (
            <div className="orders">
              {visible.map((order) => {
                const open = openId === order.id
                const itemCount = order.items.reduce((s, i) => s + i.qty, 0)
                return (
                  <div className="order-card" key={order.id}>
                    <div className="order-card__top">
                      <div>
                        <span className="order-card__inv">{order.invoice_no}</span>
                        <span className={`badge badge--${order.status}`}>
                          {order.status}
                        </span>
                      </div>
                      <span className="order-card__date">
                        {formatDateTime(order.created_at)}
                      </span>
                    </div>

                    {user?.role === 'admin' && (
                      <p className="order-card__buyer">
                        {order.buyer_name} · {order.buyer_email}
                      </p>
                    )}

                    <p className="order-card__items">
                      {order.items.map((i) => `${i.name} ×${i.qty}`).join(',  ')}
                    </p>

                    <div className="order-card__foot">
                      <span className="order-card__meta">
                        {itemCount} item{itemCount !== 1 ? 's' : ''}
                      </span>
                      <span className="order-card__total">{formatPrice(order.total)}</span>
                      <div className="order-card__actions">
                        <button
                          className="btn btn--ghost btn--sm"
                          onClick={() => setOpenId(open ? null : order.id)}
                        >
                          {open ? 'Hide invoice' : 'View invoice'}
                        </button>
                        <button
                          className="btn btn--solid btn--sm"
                          onClick={() => printInvoice(order.id)}
                        >
                          🖨 Print
                        </button>
                      </div>
                    </div>

                    {open && <Invoice order={order} />}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
