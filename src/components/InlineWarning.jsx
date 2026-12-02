// Small, non-blocking warning (e.g. "refresh failed but old data is still shown")
export default function InlineWarning({ children, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
    >
      <span aria-hidden="true">⚠️</span>
      <span>{children}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="ml-auto rounded-md border border-amber-400 px-2.5 py-1 font-medium hover:bg-amber-100"
        >
          Try again
        </button>
      )}
    </div>
  )
}