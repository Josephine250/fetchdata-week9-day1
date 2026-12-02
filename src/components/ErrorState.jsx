import { getErrorMessage } from "../api/client"

export default function ErrorState({ error, onRetry, title = "Something went wrong" }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-3xl" aria-hidden="true">⚠️</p>
      <h2 className="mt-2 font-semibold text-red-900">{title}</h2>
      <p className="mt-1 text-sm text-red-800">{getErrorMessage(error)}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      )}
    </div>
  )
}