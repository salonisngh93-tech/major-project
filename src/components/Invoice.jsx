import { formatPrice } from '../utils/format.js'

function formatDate(value) {
  try {
    // SQLite stores UTC "YYYY-MM-DD HH:MM:SS"; normalize to a Date.
    const iso = typeof value === 'string' ? value.replace(' ', 'T') + 'Z' : value
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  } catch {
    return value
  }
}

export default function Invoice({ order }) {
  if (!order) return null

  const hasShipping = order.ship_address || order.ship_city

  return (
    <div className="invoice" id="invoice-printable">
      <div className="invoice__head">
        <div className="invoice__brand">
          <span className="brand__mark">◆</span>
          <div>
            <div className="invoice__brand-name">myjewl.com</div>
            <div className="invoice__brand-tag">Fine Jewelry Atelier</div>
          </div>
        </div>
        <div className="invoice__doc">
          <h2>TAX INVOICE</h2>
          <div className="invoice__no">{order.invoice_no}</div>
          <div className="invoice__date">{formatDate(order.created_at)}</div>
        </div>
      </div>

      <div className="invoice__parties">
        <div>
          <span className="invoice__label">Billed to</span>
          <strong>{order.buyer_name}</strong>
          <span>{order.buyer_email}</span>
          {hasShipping && (
            <span>
              {order.ship_address}
              {order.ship_city ? `, ${order.ship_city}` : ''}{' '}
              {order.ship_zip || ''}
            </span>
          )}
          {order.ship_phone && <span>Ph: {order.ship_phone}</span>}
        </div>
        <div className="invoice__seller">
          <span className="invoice__label">Sold by</span>
          <strong>myjewl.com Atelier</strong>
          <span>support@myjewl.com</span>
          <span>GSTIN: 29ABCDE1234F1Z5</span>
        </div>
      </div>

      <table className="invoice__table">
        <thead>
          <tr>
            <th>Item</th>
            <th className="num">Unit price</th>
            <th className="num">Qty</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td className="num">{formatPrice(item.price)}</td>
              <td className="num">{item.qty}</td>
              <td className="num">{formatPrice(item.price * item.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice__totals">
        <div>
          <span>Taxable value</span>
          <span>{formatPrice(order.subtotal)}</span>
        </div>
        <div>
          <span>GST @ 3%</span>
          <span>{formatPrice(order.gst)}</span>
        </div>
        <div>
          <span>Shipping</span>
          <span>Free</span>
        </div>
        <div className="invoice__grand">
          <span>Total paid</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <p className="invoice__foot">
        Thank you for shopping with <strong>myjewl.com</strong>. This is a
        computer-generated invoice and does not require a signature. All pieces
        carry a lifetime craftsmanship warranty.
      </p>
    </div>
  )
}
