// Last line of defence: shown only if something crashes outside every other boundary
export default function AppFallback() {
  return (
    <div role="alert" className="mx-auto mt-20 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-3xl" aria-hidden="true">⚠️</p>
      <h1 className="mt-2 text-lg font-semibold text-red-900">Something went wrong</h1>
      <p className="mt-1 text-sm text-red-800">
        The app ran into a problem. Reloading the page usually fixes it.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Reload the page
      </button>
    </div>
  )
}