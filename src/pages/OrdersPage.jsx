import { useState } from "react"
import EmptyState from "../components/EmptyState"

const DEMO_ORDERS = [
  { id: "A-1001", item: "Wireless headphones", total: 59.99 },
  { id: "A-1002", item: "Cotton t-shirt", total: 19.5 },
  { id: "A-1003", item: "Desk lamp", total: 34.0 },
]

// Demo data only: no API call, just local state
export default function OrdersPage() {
  const [pending, setPending] = useState(DEMO_ORDERS)

  if (pending.length === 0) {
    return (
      <EmptyState
        icon="🎉"
        title="All orders delivered"
        description="You're all caught up."
        action={
          <button
            onClick={() => setPending(DEMO_ORDERS)}
            className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium hover:bg-slate-100"
          >
            Reset demo orders
          </button>
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Orders waiting for delivery (demo)</h2>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {pending.map((o) => (
          <li key={o.id} className="flex items-center justify-between gap-3 p-3">
            <div>
              <p className="font-medium text-slate-900">{o.item}</p>
              <p className="text-sm text-slate-500">
                Order {o.id} · ${o.total.toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => setPending((p) => p.filter((x) => x.id !== o.id))}
              className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Mark as delivered
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}