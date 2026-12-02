import { ErrorBoundary } from "react-error-boundary"
import { useProduct } from "../hooks/useProduct"
import ProductDetailsSkeleton from "./ProductDetailsSkeleton"
import ErrorState from "./ErrorState"
import ReviewsWidget from "./ReviewsWidget"
import WidgetFallback from "./WidgetFallback"

export default function ProductDetail({ id, onClose }) {
  const { status, data, error, refetch } = useProduct(id)

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button onClick={onClose} className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100">
            Close
          </button>
        </div>

        {status === "loading" && <ProductDetailsSkeleton />}
        {status === "error" && (
          <ErrorState error={error} onRetry={refetch} title="We couldn't load this product" />
        )}
        {status === "success" && (
          <div>
            <img src={data.thumbnail} alt="" className="mx-auto block h-48 object-contain" />
            <h2 className="mt-3 text-xl font-semibold text-slate-900">{data.title}</h2>
            <p className="text-sm text-slate-500">{data.category} · {data.brand ?? "No brand"}</p>
            <p className="mt-3 min-h-12 text-slate-700">{data.description}</p>
            <p className="mt-3 text-lg font-semibold">${data.price}</p>
            <p className="text-sm text-slate-500">Rating {data.rating} · {data.stock} in stock</p>

            {/* One widget crashing must not take down the rest of the page */}
            <ErrorBoundary FallbackComponent={WidgetFallback} onError={(err) => console.error(err)}>
              <ReviewsWidget reviews={data.reviews} />
            </ErrorBoundary>
          </div>
        )}
      </div>
    </div>
  )
}