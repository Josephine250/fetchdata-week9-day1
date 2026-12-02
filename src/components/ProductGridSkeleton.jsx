import ProductCardSkeleton from "./ProductCardSkeleton"

export default function ProductGridSkeleton({ count = 8, withActions = true }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} withActions={withActions} />
      ))}
      <span className="sr-only">Loading products…</span>
    </div>
  )
}