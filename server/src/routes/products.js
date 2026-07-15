import { Router } from 'express'
import db from '../db.js'
import { adminRequired } from '../auth.js'

const router = Router()

const FIELDS = ['name', 'category', 'metal', 'gemstone', 'weight', 'price', 'stock', 'image', 'description']

function validate(body) {
  if (!body) return 'Missing body.'
  if (!body.name?.trim()) return 'Name is required.'
  if (!body.category?.trim()) return 'Category is required.'
  if (body.price === undefined || Number(body.price) < 0 || Number.isNaN(Number(body.price)))
    return 'A valid price is required.'
  if (body.stock === undefined || Number(body.stock) < 0 || Number.isNaN(Number(body.stock)))
    return 'A valid stock count is required.'
  return null
}

function normalize(body) {
  const out = {}
  for (const f of FIELDS) out[f] = body[f] ?? null
  out.price = Number(body.price)
  out.stock = Math.trunc(Number(body.stock))
  return out
}

// GET /api/products  (public) — supports ?category= and ?q=
router.get('/', (req, res) => {
  const { category, q } = req.query
  let sql = 'SELECT * FROM products'
  const where = []
  const params = []
  if (category && category !== 'All') {
    where.push('category = ?')
    params.push(category)
  }
  if (q) {
    where.push('(name LIKE ? OR gemstone LIKE ? OR metal LIKE ?)')
    const like = `%${q}%`
    params.push(like, like, like)
  }
  if (where.length) sql += ' WHERE ' + where.join(' AND ')
  sql += ' ORDER BY created_at DESC, id DESC'
  res.json(db.prepare(sql).all(...params))
})

// GET /api/products/:id  (public)
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  if (!product) return res.status(404).json({ error: 'Product not found.' })
  res.json(product)
})

// POST /api/products  (admin)
router.post('/', adminRequired, (req, res) => {
  const error = validate(req.body)
  if (error) return res.status(400).json({ error })
  const data = normalize(req.body)
  const info = db
    .prepare(
      `INSERT INTO products (name, category, metal, gemstone, weight, price, stock, image, description)
       VALUES (@name, @category, @metal, @gemstone, @weight, @price, @stock, @image, @description)`
    )
    .run(data)
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid))
})

// PUT /api/products/:id  (admin)
router.put('/:id', adminRequired, (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Product not found.' })
  const error = validate(req.body)
  if (error) return res.status(400).json({ error })
  const data = normalize(req.body)
  db.prepare(
    `UPDATE products SET name=@name, category=@category, metal=@metal, gemstone=@gemstone,
       weight=@weight, price=@price, stock=@stock, image=@image, description=@description
     WHERE id=@id`
  ).run({ ...data, id: Number(req.params.id) })
  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id))
})

// DELETE /api/products/:id  (admin)
router.delete('/:id', adminRequired, (req, res) => {
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found.' })
  res.json({ ok: true })
})

export default router
