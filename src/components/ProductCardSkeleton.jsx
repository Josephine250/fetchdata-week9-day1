export default function ProductCardSkeleton({ withActions = true }) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white motion-safe:animate-pulse"
      aria-hidden="true"
    >
      <div className="h-40 w-full bg-slate-200" />
      <div className="p-3">
        <div className="h-12 space-y-2">
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
        </div>
        <div className="mt-1 h-5 w-1/3 rounded bg-slate-200" />
        <div className="mt-2 h-6 w-1/4 rounded bg-slate-200" />
      </div>
      {withActions && (
        <div className="mt-auto border-t border-slate-100 p-2">
          <div className="h-8 rounded-md bg-slate-200" />
        </div>
      )}
    </div>
  )
}