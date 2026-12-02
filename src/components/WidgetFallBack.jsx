export default function WidgetFallback({ resetErrorBoundary }) {
  return (
    <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm">
      <p className="font-medium text-red-900">This section couldn't be displayed.</p>
      <button onClick={resetErrorBoundary} className="mt-2 text-red-900 underline">
        Try again
      </button>
    </div>
  )
}