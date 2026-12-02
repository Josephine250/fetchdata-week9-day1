import { useEffect, useState } from "react"
import axios from "axios"
import { fetchCategories, fetchProducts } from "../api/products"
import { useCategories } from "../hooks/useCategories"
import { useProducts } from "../hooks/useProducts"
import { getSearchParam, setSearchParams } from "../utils/url"
import ProductCard from "../components/ProductCard"
import Spinner from "../components/Spinner"
import ErrorMessage from "../components/ErrorMessage"

function CategoryChips({ categories, onSelectCategory }) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          onClick={() => onSelectCategory(c)}
          className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-emerald-700 hover:text-emerald-800"
        >
          {c}
        </button>
      ))}
    </div>
  )
}

function FeaturedGrid({ products }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  )
}

/* ---------- BEFORE: nested components = request waterfall ---------- */
// Featured products are only requested AFTER the categories request finishes,
// even though they don't depend on each other.
function WaterfallHome({ onSelectCategory }) {
  const categories = useCategories() // request 1
  if (categories.status === "loading") return <Spinner />
  if (categories.status === "error") return <ErrorMessage error={categories.error} />
  return (
    <div className="space-y-6">
      <CategoryChips categories={categories.data} onSelectCategory={onSelectCategory} />
      <WaterfallFeatured /> {/* request 2 only starts now */}
    </div>
  )
}

function WaterfallFeatured() {
  const featured = useProducts({ limit: 8 })
  if (featured.status === "loading") return <Spinner />
  if (featured.status === "error") return <ErrorMessage error={featured.error} onRetry={featured.refetch} />
  return <FeaturedGrid products={featured.data.products} />
}

/* ---------- AFTER: one effect, Promise.all = parallel ---------- */
function ParallelHome({ onSelectCategory }) {
  const [state, setState] = useState({ status: "loading", products: [], categories: [], error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, status: "loading", error: null }))

    Promise.all([
      fetchProducts({ limit: 8, signal: controller.signal }),
      fetchCategories({ signal: controller.signal }),
    ])
      .then(([productsRes, categories]) => {
        setState({ status: "success", products: productsRes.products, categories, error: null })
      })
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState((s) => ({ ...s, status: "error", error }))
      })

    return () => controller.abort()
  }, [reloadKey])

  if (state.status === "loading") return <Spinner />
  if (state.status === "error") {
    return <ErrorMessage error={state.error} onRetry={() => setReloadKey((k) => k + 1)} />
  }
  return (
    <div className="space-y-6">
      <CategoryChips categories={state.categories} onSelectCategory={onSelectCategory} />
      <FeaturedGrid products={state.products} />
    </div>
  )
}

export default function HomePage({ onSelectCategory }) {
  // ?mode=waterfall shows the "before" version for the Network screenshot
  const [mode, setMode] = useState(() =>
    getSearchParam("mode", "parallel") === "waterfall" ? "waterfall" : "parallel"
  )

  function changeMode(next) {
    setMode(next)
    setSearchParams({ mode: next === "waterfall" ? "waterfall" : null })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Featured products</h2>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          
          <button
            onClick={() => changeMode("waterfall")}
            aria-pressed={mode === "waterfall"}
            className={`rounded-md px-2.5 py-1 ${mode === "waterfall" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white"}`}
          >
            Nested (waterfall)
          </button>
          <button
            onClick={() => changeMode("parallel")}
            aria-pressed={mode === "parallel"}
            className={`rounded-md px-2.5 py-1 ${mode === "parallel" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white"}`}
          >
            Parallel
          </button>
        </div>
      </div>
      {/* key forces a fresh mount so the requests run again when switching */}
      {mode === "waterfall" ? (
        <WaterfallHome key="waterfall" onSelectCategory={onSelectCategory} />
      ) : (
        <ParallelHome key="parallel" onSelectCategory={onSelectCategory} />
      )}
    </div>
  )
}