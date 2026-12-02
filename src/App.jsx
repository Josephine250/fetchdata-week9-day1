import { lazy, Suspense, useEffect, useState } from "react"
import HomePage from "./pages/HomePage"
import ProductsPage from "./pages/ProductsPage"
import CartPage from "./pages/CartPage"
import OrdersPage from "./pages/OrdersPage"
import OfflineBanner from "./components/OfflineBanner"
import ProductGridSkeleton from "./components/ProductGridSkeleton"
import { getSearchParam, setSearchParams } from "./utils/url"

// Suspense: the gallery's code is only downloaded when you open that tab
const StatesGalleryPage = lazy(() => import("./pages/StatesGalleryPage"))

const VIEWS = ["home", "products", "cart", "orders", "states"]

export default function App() {
  // Initial state is read from the URL: /?view=products&category=beauty&q=phone&page=2
  const [view, setView] = useState(() => {
    const v = getSearchParam("view", "home")
    return VIEWS.includes(v) ? v : "home"
  })
  const [category, setCategory] = useState(() => getSearchParam("category", ""))
  const [q, setQ] = useState(() => getSearchParam("q", ""))
  const [page, setPage] = useState(() => Math.max(1, Number(getSearchParam("page", 1)) || 1))
  const [cart, setCart] = useState([]) // [{ id, title, price, qty }]

  // State is written back to the URL (refresh, bookmark and share all work)
  useEffect(() => {
    setSearchParams({
      view: view === "home" ? null : view,
      category: view === "products" ? category : null,
      q: view === "products" ? q : null,
      page: view === "products" ? page : null,
    })
  }, [view, category, q, page])

  function handleCategoryChange(next) {
    setCategory(next)
    setPage(1) // a new filter starts on page 1
  }

  function handleSearchChange(next) {
    setQ(next)
    setPage(1)
  }

  function handleSelectCategory(next) {
    setCategory(next)
    setQ("")
    setPage(1)
    setView("products")
  }

  function handleAddToCart(product) {
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id)
      if (found) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { id: product.id, title: product.title, price: Number(product.price), qty: 1 }]
    })
  }

  function handleRemoveFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  const tab = (name) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      view === name ? "bg-emerald-700 text-white" : "text-slate-700 hover:bg-slate-200"
    }`

  const tabs = [
    ["home", "Home"],
    ["products", "Products"],
    ["cart", `Cart (${cartCount})`],
    ["orders", "Orders"],
    ["states", "States"],
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <OfflineBanner />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-900">Mini shop</h1>
          <nav className="flex flex-wrap gap-1" aria-label="Main">
            {tabs.map(([name, label]) => (
              <button
                key={name}
                className={tab(name)}
                aria-current={view === name ? "page" : undefined}
                onClick={() => setView(name)}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {view === "home" && <HomePage onSelectCategory={handleSelectCategory} />}

        {view === "products" && (
          <ProductsPage
            category={category}
            q={q}
            page={page}
            onCategoryChange={handleCategoryChange}
            onSearchChange={handleSearchChange}
            onPageChange={setPage}
            onAddToCart={handleAddToCart}
          />
        )}

        {view === "cart" && (
          <CartPage cart={cart} onRemove={handleRemoveFromCart} onBrowse={() => setView("products")} />
        )}

        {view === "orders" && <OrdersPage />}

        {view === "states" && (
          <Suspense fallback={<ProductGridSkeleton count={8} withActions={false} />}>
            <StatesGalleryPage />
          </Suspense>
        )}
      </main>
    </div>
  )
}