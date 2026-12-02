import { useDelayedFlag } from "../hooks/useDelayedFlag"
import ProductCard from "./ProductCard"
import ProductGridSkeleton from "./ProductGridSkeleton"
import ErrorState from "./ErrorState"
import EmptyState from "./EmptyState"
import InlineWarning from "./InlineWarning"
import RefreshingBadge from "./RefreshingBadge"

// Renders ONE of the states: idle, loading, error, empty, success,
// refreshing (isFetching + data) or stale-with-error (status "error" + data).
export default function ProductsView({
  status,
  data,
  error,
  isFetching = false,
  onRetry,
  query = "",
  onClearSearch,
  onOpen,
  onDelete,
  onAddToCart,
  skeletonCount = 12,
}) {
  // Hooks must run before any early return
  const showSpinner = useDelayedFlag(isFetching, 300)

  if (status === "idle") {
    return (
      <EmptyState
        icon="🔎"
        title="Search for a product"
        description="Type a product name to see results."
      />
    )
  }

  if (status === "loading") {
    return <ProductGridSkeleton count={skeletonCount} withActions={Boolean(onDelete || onAddToCart)} />
  }

  if (status === "error" && !data) {
    return <ErrorState error={error} onRetry={onRetry} title="We couldn't load the products" />
  }

  if (data.products.length === 0) {
    if (query) {
      return (
        <EmptyState
          icon="🔍"
          title={`No products match "${query}"`}
          description="Try a different spelling or a shorter search."
          action={
            onClearSearch && (
              <button
                onClick={onClearSearch}
                className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium hover:bg-slate-100"
              >
                Clear search
              </button>
            )
          }
        />
      )
    }
    return (
      <EmptyState
        icon="📦"
        title="No products on this page"
        description="There is nothing to show here right now."
        action={
          onRetry && (
            <button
              onClick={onRetry}
              className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium hover:bg-slate-100"
            >
              Reload products
            </button>
          )
        }
      />
    )
  }

  return (
    <>
      {/* Reserved row: the badge appears without moving the grid */}
      <div className="h-5">{showSpinner && <RefreshingBadge />}</div>

      {status === "error" && (
        <InlineWarning onRetry={onRetry}>Couldn't refresh. Showing saved results.</InlineWarning>
      )}

      {/* Keep the old results visible (faded) while new data loads */}
      <div
        className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}
        aria-busy={isFetching}
      >
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onOpen={onOpen}
              onDelete={onDelete}
              onAddToCart={onAddToCart}
            />
          ))}
        </ul>
      </div>
    </>
  )
}