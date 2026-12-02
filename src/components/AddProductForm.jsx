import { useEffect, useRef, useState } from "react"
import { createProduct } from "../api/products"
import { getErrorMessage } from "../api/client"
import { useOnlineStatus } from "../hooks/useOnlineStatus"

export default function AddProductForm({ categories = [], defaultCategory = "", onCreated }) {
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState(defaultCategory)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({}) // { title, price, form }
  const online = useOnlineStatus()

  const titleRef = useRef(null)
  const priceRef = useRef(null)
  const formErrorRef = useRef(null)

  // After a failed request, move focus to the error summary
  useEffect(() => {
    if (errors.form) formErrorRef.current?.focus()
  }, [errors.form])

  // The user submitted: do the request in the handler, not in an effect
  async function handleSubmit(e) {
    e.preventDefault()
    const numericPrice = Number(price)
    const next = {}
    if (!title.trim()) next.title = "Enter a product name."
    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      next.price = "Enter a valid price (0 or more)."
    }

    if (next.title || next.price) {
      setErrors(next)
      // Move focus to the first invalid field
      if (next.title) titleRef.current?.focus()
      else priceRef.current?.focus()
      return
    }

    setSaving(true)
    setErrors({})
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
      setErrors({ form: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold text-slate-900">Add a product</h2>

      <div className="mt-3 flex flex-wrap items-start gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="product-title" className="text-sm text-slate-600">Name</label>
          <input
            id="product-title"
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "product-title-error" : undefined}
            className={inputClass}
          />
          {errors.title && (
            <p id="product-title-error" className="text-xs text-red-700">⚠ {errors.title}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-price" className="text-sm text-slate-600">Price ($)</label>
          <input
            id="product-price"
            ref={priceRef}
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? "product-price-error" : undefined}
            className={`${inputClass} w-28`}
          />
          {errors.price && (
            <p id="product-price-error" className="text-xs text-red-700">⚠ {errors.price}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="product-category" className="text-sm text-slate-600">Category</label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">Select…</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* mt-6 lines the button up with the inputs (label height + gap) */}
        <button
          type="submit"
          disabled={saving || !online}
          aria-busy={saving}
          className="mt-6 rounded-md bg-emerald-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Add product"}
        </button>
      </div>

      {!online && (
        <p className="mt-2 text-sm text-amber-800">
          ⚠ You're offline. Reconnect to add products.
        </p>
      )}

      {errors.form && (
        <p
          ref={formErrorRef}
          tabIndex={-1}
          role="alert"
          className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          ⚠ We couldn't add the product. {errors.form}
        </p>
      )}
    </form>
  )
}