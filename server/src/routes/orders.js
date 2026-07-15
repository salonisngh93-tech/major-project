import { Router } from 'express'
import db from '../db.js'
import { authRequired } from '../auth.js'

const router = Router()

const GST_RATE = 0.03 // jewelry GST in India; displayed prices are treated as inclusive

// Fetch a full order (with its line items) shaped for the client / invoice.
function getOrder(id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)
  if (!order) return null
  const items = db
    .prepare('SELECT id, product_id, name, price, qty FROM order_items WHERE order_id = ?')
    .all(id)
  return { ...order, items }
}

// POST /api/orders  (auth) — place an order from a list of { productId, qty }.
router.post('/', authRequired, (req, res) => {
  const { items, shipping } = req.body || {}
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' })
  }

  const placeOrder = db.transaction(() => {
    // Resolve every line against live DB data (never trust client-side prices).
    const lines = []
    let total = 0
    for (const line of items) {
      const qty = Math.trunc(Number(line.qty))
      if (!qty || qty < 1) throw httpError(400, 'Invalid quantity in cart.')
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(line.productId)
      if (!product) throw httpError(404, `A product in your cart no longer exists.`)
      if (product.stock < qty) {
        throw httpError(409, `Only ${product.stock} of "${product.name}" remain in stock.`)
      }
      lines.push({ product, qty })
      total += product.price * qty
    }

    const subtotalEx = total / (1 + GST_RATE)
    const gst = total - subtotalEx

    // Insert order with a temporary unique invoice number, then upgrade to INV-000123.
    const info = db
      .prepare(
        `INSERT INTO orders
          (invoice_no, user_id, buyer_name, buyer_email,
           ship_address, ship_city, ship_zip, ship_phone, subtotal, gst, total)
         VALUES (lower(hex(randomblob(8))), @user_id, @buyer_name, @buyer_email,
           @ship_address, @ship_city, @ship_zip, @ship_phone, @subtotal, @gst, @total)`
      )
      .run({
        user_id: req.user.id,
        buyer_name: req.user.name,
        buyer_email: req.user.email,
        ship_address: shipping?.address ?? null,
        ship_city: shipping?.city ?? null,
        ship_zip: shipping?.zip ?? null,
        ship_phone: shipping?.phone ?? null,
        subtotal: round2(subtotalEx),
        gst: round2(gst),
        total: round2(total)
      })

    const orderId = info.lastInsertRowid
    db.prepare(
      `UPDATE orders SET invoice_no = 'INV-' || substr('000000' || id, -6) WHERE id = ?`
    ).run(orderId)

    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)'
    )
    const decStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?')
    for (const { product, qty } of lines) {
      insertItem.run(orderId, product.id, product.name, product.price, qty)
      decStock.run(qty, product.id)
    }

    return orderId
  })

  try {
    const orderId = placeOrder()
    res.status(201).json(getOrder(orderId))
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message })
    console.error(err)
    res.status(500).json({ error: 'Could not place order.' })
  }
})

// GET /api/orders  (auth) — current user's orders; admins see all.
router.get('/', authRequired, (req, res) => {
  const rows =
    req.user.role === 'admin'
      ? db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC').all()
      : db
          .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
          .all(req.user.id)
  res.json(rows.map((o) => getOrder(o.id)))
})

// GET /api/orders/:id  (auth) — owner or admin only.
router.get('/:id', authRequired, (req, res) => {
  const order = getOrder(req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found.' })
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized to view this order.' })
  }
  res.json(order)
})

function round2(n) {
  return Math.round(n * 100) / 100
}

function httpError(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

export default router
