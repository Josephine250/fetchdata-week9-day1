import { useState } from "react"
import { deleteProduct } from "../api/products"
import { useProducts } from "../hooks/useProducts"
import { useCategories } from "../hooks/useCategories"
import { useToast } from "../hooks/useToast"
import ProductsView from "../components/ProductsView"
import ProductDetail from "../components/ProductDetail"
import AddProductForm from "../components/AddProductForm"
import InlineWarning from "../components/InlineWarning"
import Toast from "../components/Toast"

const LIMIT = 12

// This page OWNS the products (closest common parent of the list,
// the add form and the delete buttons), so mutations happen here.
export default function ProductsPage({
  category,
  q,
  page,
  onCategoryChange,
  onSearchChange,
  onPageChange,
  onAddToCart,
}) {
  const query = q.trim()
  const skip = (page - 1) * LIMIT
  const { status, data, error, isFetching, refetch, setProducts } = useProducts({
    category,
    q: query,
    limit: LIMIT,
    skip,
  })
  const categories = useCategories()
  const { item, toast } = useToast()
  const [selectedId, setSelectedId] = useState(null)

  const products = data?.products ?? []
  const totalPages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1

  // Text announced to screen readers (and shown to everyone)
  let statusMessage
  if (status === "loading") statusMessage = "Loading products…"
  else if (status === "error" && !data) statusMessage = "We couldn't load the products."
  else if (status === "error") statusMessage = "Couldn't refresh. Showing saved results."
  else if (isFetching) statusMessage = "Updating products…"
  else if (products.length === 0) statusMessage = query ? `No results for "${query}".` : "No products to show."
  else statusMessage = `Showing ${products.length} of ${data.total} products.`

  // Strategy 2: update local state from the server response
  function handleCreated(created) {
    // DummyJSON always returns the same id, so give local items a unique one
    const product = { ...created, id: `local-${crypto.randomUUID()}`, isLocal: true }
    setProducts((prev) => [product, ...prev])
    toast("Product added")
  }

  // Strategy 3: optimistic update with rollback
  async function handleDelete(id) {
    const previous = products
    const target = previous.find((x) => x.id === id)
    setProducts((p) => p.filter((x) => x.id !== id)) // optimistic

    if (target?.isLocal) {
      // Added in this session: the server has no such product, so don't call it
      toast("Product deleted")
      return
    }

    try {
      await deleteProduct(id)
      toast("Product deleted")
    } catch {
      setProducts(previous) // roll back
      toast.error("Couldn't delete the product. It was put back. Please try again.")
    }
  }

  function handleAddToCart(product) {
    onAddToCart(product)
    toast(`Added "${product.title}" to the cart`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-600" htmlFor="search">Search</label>
        <input
          id="search"
          type="search"
          value={q}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products"
          className="w-56 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
        />

        <label className="text-sm text-slate-600" htmlFor="category">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          disabled={Boolean(query)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
        >
          <option value="">All products</option>
          {(categories.data ?? []).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {query && <span className="text-xs text-slate-500">Search looks in all categories.</span>}
      </div>

      {categories.status === "error" && (
        <InlineWarning onRetry={categories.refetch}>
          Couldn't load the category list. Products are still available.
        </InlineWarning>
      )}

      <AddProductForm
        categories={categories.data ?? []}
        defaultCategory={category}
        onCreated={handleCreated}
      />

      <p aria-live="polite" className="min-h-5 text-sm text-slate-500">{statusMessage}</p>

      <ProductsView
        status={status}
        data={data}
        error={error}
        isFetching={isFetching}
        onRetry={refetch}
        query={query}
        onClearSearch={() => onSearchChange("")}
        onOpen={(prod) => !prod.isLocal && setSelectedId(prod.id)}
        onDelete={handleDelete}
        onAddToCart={handleAddToCart}
        skeletonCount={LIMIT}
      />

      {data && (products.length > 0 || page > 1) && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {selectedId != null && <ProductDetail id={selectedId} onClose={() => setSelectedId(null)} />}
      <Toast item={item} />
    </div>
  )
}