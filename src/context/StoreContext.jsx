import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'
import { api } from '../api.js'

const StoreContext = createContext(null)
const CART_KEY = 'rj_cart'

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [cart, setCart] = useState(loadCart)

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true)
    try {
      const list = await api.listProducts()
      setProducts(list)
    } catch (e) {
      console.error('Failed to load products:', e.message)
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  useEffect(() => {
    refreshProducts()
  }, [refreshProducts])

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  // ----- Inventory (admin) — persisted via the API -----
  async function addProduct(data) {
    const product = await api.createProduct(data)
    await refreshProducts()
    return product
  }

  async function updateProduct(id, data) {
    const product = await api.updateProduct(id, data)
    await refreshProducts()
    return product
  }

  async function removeProduct(id) {
    await api.deleteProduct(id)
    setCart((prev) => prev.filter((c) => c.id !== id))
    await refreshProducts()
  }

  // ----- Cart (client-side, references product ids) -----
  function addToCart(product, qty = 1) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === product.id)
      if (existing) {
        return prev.map((c) => (c.id === product.id ? { ...c, qty: c.qty + qty } : c))
      }
      return [...prev, { id: product.id, qty }]
    })
  }

  function setCartQty(id, qty) {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: Math.max(1, qty) } : c))
        .filter((c) => c.qty > 0)
    )
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.id !== id))
  }

  function clearCart() {
    setCart([])
  }

  const cartDetailed = useMemo(
    () =>
      cart
        .map((c) => {
          const product = products.find((p) => p.id === c.id)
          if (!product) return null
          return { ...product, qty: c.qty, lineTotal: product.price * c.qty }
        })
        .filter(Boolean),
    [cart, products]
  )

  const cartTotal = cartDetailed.reduce((sum, item) => sum + item.lineTotal, 0)
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0)

  // ----- Orders — placed via the API (server prices + decrements stock) -----
  async function placeOrder(shipping) {
    const items = cart.map((c) => ({ productId: c.id, qty: c.qty }))
    const order = await api.createOrder({ items, shipping })
    clearCart()
    await refreshProducts()
    return order
  }

  const value = useMemo(
    () => ({
      products,
      loadingProducts,
      refreshProducts,
      addProduct,
      updateProduct,
      removeProduct,
      cart,
      cartDetailed,
      cartTotal,
      cartCount,
      addToCart,
      setCartQty,
      removeFromCart,
      clearCart,
      placeOrder
    }),
    [products, loadingProducts, cart, cartDetailed, cartTotal, cartCount, refreshProducts]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
