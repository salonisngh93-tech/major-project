import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { CATEGORIES } from '../data/seedProducts.js'
import { formatPrice } from '../utils/format.js'
import { onImageError } from '../utils/imageFallback.js'

const EMPTY = {
  name: '',
  category: 'Rings',
  metal: '',
  gemstone: '',
  weight: '',
  price: '',
  stock: '',
  description: '',
  image: ''
}

// Pool of real jewelry photos used when the admin doesn't supply an image URL.
const RANDOM_PHOTOS = [
  '1605100804763-247f67b3557e',
  '1599643478518-a784e5dc4c8f',
  '1535632066927-ab7c9ab60908',
  '1611652022419-a9419f74343d',
  '1515562141207-7a88fb7ce338',
  '1576022162028-1c3a4a4a0e0c',
  '1602173574767-37ac01994b2a',
  '1603561591411-07134e71a2a9',
  '1591209627083-fbb9b6a1a4d8',
  '1617038220319-276d3cfab638'
]

// Returns a random real jewelry photo so new items always have an image.
function randomImage() {
  const id = RANDOM_PHOTOS[Math.floor(Math.random() * RANDOM_PHOTOS.length)]
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&h=600&q=80`
}

export default function Admin() {
  const { products, addProduct, updateProduct, removeProduct } = useStore()
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [flash, setFlash] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0)
  const lowStock = products.filter((p) => p.stock <= 2).length

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function resetForm() {
    setForm(EMPTY)
    setEditingId(null)
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    const payload = {
      ...form,
      image: form.image.trim() || randomImage()
    }
    const name = form.name
    setBusy(true)
    try {
      if (editingId) {
        await updateProduct(editingId, payload)
        setFlash(`Updated “${name}”.`)
      } else {
        await addProduct(payload)
        setFlash(`Added “${name}” to the collection.`)
      }
      resetForm()
      setTimeout(() => setFlash(''), 2500)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id) {
    setError('')
    try {
      await removeProduct(id)
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(p) {
    setEditingId(p.id)
    setForm({
      name: p.name,
      category: p.category,
      metal: p.metal,
      gemstone: p.gemstone,
      weight: p.weight,
      price: p.price,
      stock: p.stock,
      description: p.description,
      image: p.image?.startsWith('data:') ? '' : p.image || ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="page admin">
      <div className="admin__head">
        <div>
          <h1 className="page-title">Inventory Management</h1>
          <p className="section-sub">Add, price and curate your collection.</p>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="stat__num">{products.length}</span>
            <span className="stat__label">Pieces</span>
          </div>
          <div className="stat">
            <span className="stat__num">{formatPrice(totalValue)}</span>
            <span className="stat__label">Stock value</span>
          </div>
          <div className="stat">
            <span className="stat__num">{lowStock}</span>
            <span className="stat__label">Low stock</span>
          </div>
        </div>
      </div>

      {flash && <div className="alert alert--success">{flash}</div>}
      {error && <div className="alert alert--error">{error}</div>}

      <div className="admin__grid">
        <form className="admin-form" onSubmit={submit}>
          <h3>{editingId ? 'Edit piece' : 'Add a new piece'}</h3>

          <label className="field">
            <span>Name</span>
            <input
              className="input"
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Crimson Solitaire Ring"
            />
          </label>

          <div className="form__row">
            <label className="field">
              <span>Category</span>
              <select
                className="input"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Gemstone</span>
              <input
                className="input"
                required
                value={form.gemstone}
                onChange={(e) => set('gemstone', e.target.value)}
                placeholder="Ruby"
              />
            </label>
          </div>

          <div className="form__row">
            <label className="field">
              <span>Metal</span>
              <input
                className="input"
                required
                value={form.metal}
                onChange={(e) => set('metal', e.target.value)}
                placeholder="18K Rose Gold"
              />
            </label>
            <label className="field">
              <span>Weight</span>
              <input
                className="input"
                value={form.weight}
                onChange={(e) => set('weight', e.target.value)}
                placeholder="4.2g"
              />
            </label>
          </div>

          <div className="form__row">
            <label className="field">
              <span>Current price (₹)</span>
              <input
                className="input"
                type="number"
                min="0"
                required
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="84500"
              />
            </label>
            <label className="field">
              <span>Stock</span>
              <input
                className="input"
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => set('stock', e.target.value)}
                placeholder="6"
              />
            </label>
          </div>

          <label className="field">
            <span>Image URL (optional)</span>
            <input
              className="input"
              value={form.image}
              onChange={(e) => set('image', e.target.value)}
              placeholder="Leave blank for a generated gem image"
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="A radiant Burmese ruby cradled in rose gold…"
            />
          </label>

          <div className="admin-form__actions">
            <button type="submit" className="btn btn--solid btn--block" disabled={busy}>
              {busy
                ? 'Saving…'
                : editingId
                ? 'Save changes'
                : 'Add to collection'}
            </button>
            {editingId && (
              <button type="button" className="btn btn--ghost" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-list">
          <h3>Current collection ({products.length})</h3>
          <div className="admin-table">
            {products.map((p) => (
              <div className="admin-item" key={p.id}>
                <img
                  src={p.image}
                  alt={p.name}
                  className="admin-item__img"
                  onError={onImageError}
                />
                <div className="admin-item__info">
                  <span className="admin-item__name">{p.name}</span>
                  <span className="admin-item__meta">
                    {p.category} · {p.gemstone}
                  </span>
                </div>
                <div className="admin-item__price">{formatPrice(p.price)}</div>
                <div
                  className={`admin-item__stock ${
                    p.stock <= 2 ? 'is-low' : ''
                  }`}
                >
                  {p.stock} left
                </div>
                <div className="admin-item__actions">
                  <button className="btn btn--ghost btn--sm" onClick={() => startEdit(p)}>
                    Edit
                  </button>
                  <button
                    className="btn btn--danger btn--sm"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
