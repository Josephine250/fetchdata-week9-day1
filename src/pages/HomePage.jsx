import { useEffect, useState } from "react"
import { fetchCategories, fetchProducts } from "../api/products"
import { useCategories } from "../hooks/useCategories"
import { useProducts } from "../hooks/useProducts"
import { getSearchParam, setSearchParams } from "../utils/url"
import ProductCard from "../components/ProductCard"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ErrorState from "../components/ErrorState"
import InlineWarning from "../components/InlineWarning"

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

// Same height as a real chip (text-sm 20px + py-1 8px + border 2px = 30px)
function CategoryChipsSkeleton() {
  return (
    <div className="flex flex-wrap gap-2" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} className="h-[30px] w-24 rounded-full bg-slate-200 motion-safe:animate-pulse" />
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

  if (categories.status === "loading") {
    return (
      <div className="space-y-6">
        <CategoryChipsSkeleton />
        <ProductGridSkeleton count={8} withActions={false} />
      </div>
    )
  }
  if (categories.status === "error") {
    return <ErrorState error={categories.error} onRetry={categories.refetch} title="We couldn't load the shop" />
  }
  return (
    <div className="space-y-6">
      <CategoryChips categories={categories.data} onSelectCategory={onSelectCategory} />
      <WaterfallFeatured /> {/* request 2 only starts now */}
    </div>
  )
}

function WaterfallFeatured() {
  const featured = useProducts({ limit: 8 })
  if (featured.status === "loading") return <ProductGridSkeleton count={8} withActions={false} />
  if (featured.status === "error" && !featured.data) {
    return <ErrorState error={featured.error} onRetry={featured.refetch} title="We couldn't load featured products" />
  }
  return <FeaturedGrid products={featured.data.products} />
}

/* ---------- AFTER: one effect, parallel, with partial failures ---------- */
// Promise.allSettled starts both requests at the same time (like Promise.all)
// but one failing does not throw away the other one.
function ParallelHome({ onSelectCategory }) {
  const [state, setState] = useState({ status: "loading", products: null, categories: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: "loading", products: null, categories: null })

    Promise.allSettled([
      fetchProducts({ limit: 8, signal: controller.signal }),
      fetchCategories({ signal: controller.signal }),
    ]).then(([productsRes, categoriesRes]) => {
      if (controller.signal.aborted) return // unmounted or reloaded: ignore
      setState({
        status: "done",
        products:
          productsRes.status === "fulfilled"
            ? { data: productsRes.value.products }
            : { error: productsRes.reason },
        categories:
          categoriesRes.status === "fulfilled"
            ? { data: categoriesRes.value }
            : { error: categoriesRes.reason },
      })
    })

    return () => controller.abort()
  }, [reloadKey])

  const reload = () => setReloadKey((k) => k + 1)

  if (state.status === "loading") {
    return (
      <div className="space-y-6">
        <CategoryChipsSkeleton />
        <ProductGridSkeleton count={8} withActions={false} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {state.categories.error ? (
        <InlineWarning onRetry={reload}>Couldn't load the categories.</InlineWarning>
      ) : (
        <CategoryChips categories={state.categories.data} onSelectCategory={onSelectCategory} />
      )}

      {state.products.error ? (
        <ErrorState error={state.products.error} onRetry={reload} title="We couldn't load featured products" />
      ) : (
        <FeaturedGrid products={state.products.data} />
      )}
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
          <span>Loading mode:</span>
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