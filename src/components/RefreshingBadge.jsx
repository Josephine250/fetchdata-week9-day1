export default function RefreshingBadge() {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
      <span
        className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-emerald-700 motion-safe:animate-spin"
        aria-hidden="true"
      />
      Updating…
    </span>
  )
}