import EmptyState from "../components/EmptyState"

export default function CartPage({ cart, onRemove, onBrowse }) {
  if (cart.length === 0) {
    return (
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        description="Add a product to get started."
        action={
          <button
            onClick={onBrowse}
            className="rounded-md bg-emerald-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Browse products
          </button>
        }
      />
    )
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0)

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Your cart</h2>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {cart.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 p-3">
            <div>
              <p className="font-medium text-slate-900">{item.title}</p>
              <p className="text-sm text-slate-500">
                {item.qty} × ${item.price.toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => onRemove(item.id)}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p className="text-right font-semibold text-slate-900">Total: ${total.toFixed(2)}</p>
    </div>
  )
}