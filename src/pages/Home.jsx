import { useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES } from '../data/seedProducts.js'

export default function Home() {
  const { products, loadingProducts } = useStore()
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')

  const visible = useMemo(() => {
    let list = products
    if (filter !== 'All') list = list.filter((p) => p.category === filter)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.gemstone.toLowerCase().includes(q) ||
          p.metal.toLowerCase().includes(q)
      )
    }
    list = [...list]
    if (sort === 'low') list.sort((a, b) => a.price - b.price)
    if (sort === 'high') list.sort((a, b) => b.price - a.price)
    return list
  }, [products, filter, query, sort])

  return (
    <>
      <section className="hero">
        <div className="hero__glow" />
        <div className="hero__content">
          <p className="hero__eyebrow">The 2026 Crimson Collection</p>
          <h1 className="hero__title">
            Jewels that carry
            <br />
            <em>a little fire.</em>
          </h1>
          <p className="hero__sub">
            Hand-set rubies, garnets and rose-gold heirlooms. Browse freely —
            sign in only when you're ready to make a piece yours.
          </p>
          <a href="#catalog" className="btn btn--solid btn--lg">
            Explore the Collection
          </a>
        </div>
      </section>

      <section id="catalog" className="catalog">
        <div className="catalog__head">
          <div>
            <h2 className="section-title">The Collection</h2>
            <p className="section-sub">{visible.length} pieces available</p>
          </div>
          <div className="catalog__tools">
            <input
              className="input input--search"
              placeholder="Search rubies, gold, rings…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="input input--select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="chips">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              className={`chip ${filter === cat ? 'chip--active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loadingProducts ? (
          <p className="empty">Loading the collection…</p>
        ) : visible.length === 0 ? (
          <p className="empty">No pieces match your search.</p>
        ) : (
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
