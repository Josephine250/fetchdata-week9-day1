import { useState } from "react"
import { useProducts } from "../hooks/useProducts"
import { fetchMissingProduct, fetchServerError } from "../api/products"
import ProductsView from "../components/ProductsView"
import ProductGridSkeleton from "../components/ProductGridSkeleton"
import ErrorState from "../components/ErrorState"

const STATES = [
  { id: "idle", label: "Idle", hint: "Nothing requested yet. Show a hint." },
  { id: "loading", label: "Loading", hint: "First load: a skeleton with the same layout as the cards." },
  { id: "success", label: "Success", hint: "The content." },
  { id: "empty", label: "Empty", hint: "Success but zero items: explanation + next action." },
  { id: "error", label: "Error", hint: "Failed and nothing to show: message + retry." },
  { id: "refreshing", label: "Refreshing", hint: "Old content, faded, with a small indicator (appears after 300 ms)." },
  { id: "stale-with-error", label: "Stale with error", hint: "Refresh failed, old data still shown with a warning." },
]

// A fake error shaped like an Axios 500 error, so getErrorMessage() gives the 500 text
const FAKE_500 = { response: { status: 500, data: {} } }

function propsFor(state, data) {
  switch (state) {
    case "idle":
      return { status: "idle", data: null }
    case "loading":
      return { status: "loading", data: null }
    case "success":
      return { status: "success", data }
    case "empty":
      return { status: "success", data: { ...data, products: [] }, query: "headphones" }
    case "error":
      return { status: "error", data: null, error: FAKE_500 }
    case "refreshing":
      return { status: "success", data, isFetching: true }
    case "stale-with-error":
      return { status: "error", data, error: FAKE_500 }
    default:
      return { status: "success", data }
  }
}

export default function StatesGalleryPage() {
  const real = useProducts({ limit: 8 })
  const [selected, setSelected] = useState("success")
  const [lastTest, setLastTest] = useState(null) // the function of the last real test
  const [testResult, setTestResult] = useState(null) // { error } | { ok: true } | null
  const [testing, setTesting] = useState(false)

  async function runTest(fn) {
    setLastTest(() => fn)
    setTesting(true)
    setTestResult(null)
    try {
      await fn()
      setTestResult({ ok: true })
    } catch (error) {
      setTestResult({ error })
    } finally {
      setTesting(false)
    }
  }

  // The gallery needs real products to show success / empty / refreshing / stale
  if (!real.data) {
    return real.status === "error" ? (
      <ErrorState error={real.error} onRetry={real.refetch} title="We couldn't load the gallery data" />
    ) : (
      <ProductGridSkeleton count={8} withActions={false} />
    )
  }

  const current = STATES.find((s) => s.id === selected)

  return (
    <div className="space-y-8">
      <section aria-labelledby="gallery-heading" className="space-y-4">
        <h2 id="gallery-heading" className="text-lg font-semibold text-slate-900">
          Product grid states
        </h2>

        <div role="group" aria-label="Choose a state" className="flex flex-wrap gap-2">
          {STATES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s.id)}
              aria-pressed={selected === s.id}
              className={`rounded-md px-3 py-1.5 text-sm ${
                selected === s.id ? "bg-slate-900 text-white" : "border border-slate-300 bg-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <p className="text-sm text-slate-600">{current.hint}</p>

        <ProductsView
          {...propsFor(selected, real.data)}
          skeletonCount={8}
          onRetry={() => setSelected("success")}
          onClearSearch={() => setSelected("success")}
        />
      </section>

      <section aria-labelledby="tests-heading" className="space-y-4">
        <h2 id="tests-heading" className="text-lg font-semibold text-slate-900">
          Test real errors
        </h2>
        <p className="text-sm text-slate-600">
          For the offline test: open DevTools, go to Network, choose "Offline", then click a button below.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => runTest(fetchMissingProduct)}
            disabled={testing}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Wrong URL (404)
          </button>
          <button
            onClick={() => runTest(fetchServerError)}
            disabled={testing}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Server error (httpstat.us/500)
          </button>
        </div>

        <div aria-live="polite">
          {testing && <p className="text-sm text-slate-500">Testing…</p>}
          {testResult?.ok && <p className="text-sm text-slate-600">The request succeeded (no error).</p>}
        </div>

        {testResult?.error && (
          <ErrorState
            error={testResult.error}
            onRetry={() => runTest(lastTest)}
            title="We couldn't complete the request"
          />
        )}
      </section>
    </div>
  )
}