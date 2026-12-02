import { useState } from "react"
import { deleteProduct } from "../api/products"
import { getErrorMessage } from "../api/client"
import { useProducts } from "../hooks/useProducts"
import { useCategories } from "../hooks/useCategories"
import { useToast } from "../hooks/useToast"
import ProductCard from "../components/ProductCard"
import ProductDetail from "../components/ProductDetail"
import AddProductForm from "../components/AddProductForm"
import Spinner from "../components/Spinner"
import ErrorMessage from "../components/ErrorMessage"
import Toast from "../components/Toast"

const LIMIT = 12

// This page OWNS the products (closest common parent of the list,
// the add form and the delete buttons), so mutations happen here.
export default function ProductsPage({ category, page, onCategoryChange, onPageChange }) {
  const skip = (page - 1) * LIMIT
  const { status, data, error, refetch, setProducts } = useProducts({ category, limit: LIMIT, skip })
  const categories = useCategories()
  const { item, toast } = useToast()
  const [selectedId, setSelectedId] = useState(null)

  const products = data?.products ?? []
  const totalPages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1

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
    } catch (err) {
      setProducts(previous) // roll back
      toast.error(`Couldn't delete. ${getErrorMessage(err)}`)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-600" htmlFor="category">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="">All products</option>
          {(categories.data ?? []).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <AddProductForm
        categories={categories.data ?? []}
        defaultCategory={category}
        onCreated={handleCreated}
      />

      {status === "loading" && <Spinner />}
      {status === "error" && <ErrorMessage error={error} onRetry={refetch} />}
      {status === "success" && (
        <>
          {products.length === 0 ? (
            <p className="py-8 text-slate-500">No products here. Add one with the form above.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpen={(prod) => !prod.isLocal && setSelectedId(prod.id)}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="rounded-md border border-slate-300 bg-slate-400 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="rounded-md border border-slate-300 bg-slate-400 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}

      {selectedId != null && <ProductDetail id={selectedId} onClose={() => setSelectedId(null)} />}
      <Toast item={item} />
    </div>
  )
}