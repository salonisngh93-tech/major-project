import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../utils/format.js'
import { onImageError } from '../utils/imageFallback.js'

export default function ProductCard({ product }) {
  const { addToCart } = useStore()
  const soldOut = product.stock <= 0

  return (
    <article className="card">
      <Link to={`/product/${product.id}`} className="card__media">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={onImageError}
        />
        <span className="card__cat">{product.category}</span>
        {soldOut && <span className="card__soldout">Sold Out</span>}
      </Link>
      <div className="card__body">
        <h3 className="card__title">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="card__meta">
          {product.metal} · {product.gemstone}
        </p>
        <div className="card__foot">
          <span className="card__price">{formatPrice(product.price)}</span>
          <button
            className="btn btn--solid btn--sm"
            disabled={soldOut}
            onClick={() => addToCart(product)}
          >
            {soldOut ? 'Unavailable' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  )
}
