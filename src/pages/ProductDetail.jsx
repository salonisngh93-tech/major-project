import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../utils/format.js'
import { onImageError } from '../utils/imageFallback.js'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, loadingProducts, addToCart } = useStore()
  const product = products.find((p) => String(p.id) === String(id))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  if (loadingProducts && !product) {
    return (
      <div className="page narrow center">
        <p className="empty">Loading…</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="page narrow">
        <p className="empty">This piece is no longer available.</p>
        <Link to="/" className="btn btn--ghost">
          ← Back to collection
        </Link>
      </div>
    )
  }

  const soldOut = product.stock <= 0

  function handleAdd() {
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Back to collection
      </Link>
      <div className="detail">
        <div className="detail__media">
          <img src={product.image} alt={product.name} onError={onImageError} />
        </div>
        <div className="detail__info">
          <span className="detail__cat">{product.category}</span>
          <h1 className="detail__title">{product.name}</h1>
          <p className="detail__price">{formatPrice(product.price)}</p>
          <p className="detail__desc">{product.description}</p>

          <dl className="specs">
            <div>
              <dt>Metal</dt>
              <dd>{product.metal}</dd>
            </div>
            <div>
              <dt>Gemstone</dt>
              <dd>{product.gemstone}</dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>{product.weight}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{soldOut ? 'Sold out' : `${product.stock} in stock`}</dd>
            </div>
          </dl>

          {!soldOut && (
            <div className="detail__buy">
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                >
                  +
                </button>
              </div>
              <button className="btn btn--solid btn--lg" onClick={handleAdd}>
                {added ? '✓ Added to bag' : 'Add to bag'}
              </button>
              <button
                className="btn btn--ghost btn--lg"
                onClick={() => {
                  addToCart(product, qty)
                  navigate('/cart')
                }}
              >
                Buy now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
