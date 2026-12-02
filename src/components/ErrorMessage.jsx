import { getErrorMessage } from "../api/client"

export default function ErrorMessage({ error, onRetry }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
      <p className="font-medium">Couldn't load the data</p>
      <p className="mt-1 text-sm">{error?.userMessage ?? getErrorMessage(error)}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 rounded-md bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800"
        >
          Try again
        </button>
      )}
    </div>
  )
}