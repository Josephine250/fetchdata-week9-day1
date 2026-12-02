import { useState } from "react"
import { createProduct } from "../api/products"
import { getErrorMessage } from "../api/client"

export default function AddProductForm({ categories = [], defaultCategory = "", onCreated }) {
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState(defaultCategory)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // The user submitted: do the request in the handler, not in an effect
  async function handleSubmit(e) {
    e.preventDefault()
    const numericPrice = Number(price)
    if (!title.trim()) return setError("Enter a product name.")
    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      return setError("Enter a valid price (0 or more).")
    }

    setSaving(true)
    setError(null)
    try {
      const created = await createProduct({
        title: title.trim(),
        price: numericPrice,
        category: category || categories[0] || "general",
      })
      onCreated(created)
      setTitle("")
      setPrice("")
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold text-slate-900">Add a product</h2>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-slate-600">
          Name
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-600">
          Price ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={`${inputClass} w-28`}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-600">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            <option value="">Select…</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-emerald-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Add product"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
    </form>
  )
}