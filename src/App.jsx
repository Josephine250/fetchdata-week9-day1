import { useEffect, useState } from "react"
import HomePage from "./pages/HomePage"
import ProductsPage from "./pages/ProductsPage"
import { getSearchParam, setSearchParams } from "./utils/url"

export default function App() {
  // Initial state is read from the URL: /?view=products&category=beauty&page=2
  const [view, setView] = useState(() =>
    getSearchParam("view", "home") === "products" ? "products" : "home"
  )
  const [category, setCategory] = useState(() => getSearchParam("category", ""))
  const [page, setPage] = useState(() => Math.max(1, Number(getSearchParam("page", 1)) || 1))

  // State is written back to the URL (refresh, bookmark and share all work)
  useEffect(() => {
    setSearchParams({
      view: view === "products" ? "products" : null,
      category: view === "products" ? category : null,
      page: view === "products" ? page : null,
    })
  }, [view, category, page])

  function handleCategoryChange(next) {
    setCategory(next)
    setPage(1) // a new filter starts on page 1
  }

  function handleSelectCategory(next) {
    setCategory(next)
    setPage(1)
    setView("products")
  }

  const tab = (name) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      view === name ? "bg-emerald-700 text-white" : "text-slate-700 hover:bg-slate-200"
    }`

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-900">Mini shop</h1>
          <nav className="flex gap-1">
            <button className={tab("home")} onClick={() => setView("home")}>Home</button>
            <button className={tab("products")} onClick={() => setView("products")}>Products</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {view === "home" ? (
          <HomePage onSelectCategory={handleSelectCategory} />
        ) : (
          <ProductsPage
            category={category}
            page={page}
            onCategoryChange={handleCategoryChange}
            onPageChange={setPage}
          />
        )}
      </main>
    </div>
  )
}