export default function ProductDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading product details" className="motion-safe:animate-pulse">
      <div aria-hidden="true">
        <div className="mx-auto h-48 w-48 rounded bg-slate-200" />
        <div className="mt-3 h-7 w-3/4 rounded bg-slate-200" />
        <div className="h-5 w-1/2 rounded bg-slate-200" />
        <div className="mt-3 min-h-12 space-y-2">
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-2/3 rounded bg-slate-200" />
        </div>
        <div className="mt-3 h-7 w-1/4 rounded bg-slate-200" />
        <div className="h-5 w-1/2 rounded bg-slate-200" />
      </div>
      <span className="sr-only">Loading product details…</span>
    </div>
  )
}