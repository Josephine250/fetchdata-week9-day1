export default function ProductCard({ product, onOpen, onDelete, onAddToCart }) {
  const hasActions = Boolean(onDelete || onAddToCart)

  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      <button
        onClick={() => onOpen?.(product)}
        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        aria-label={`View details for ${product.title}`}
      >
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt=""
            loading="lazy"
            className="block h-40 w-full bg-slate-100 object-contain"
          />
        ) : (
          <div className="flex h-40 w-full items-center justify-center bg-slate-100 text-sm text-slate-400">
            No image
          </div>
        )}
        <div className="p-3">
          <h3 className="line-clamp-2 h-12 font-medium text-slate-900">{product.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{product.category}</p>
          <p className="mt-2 font-semibold text-slate-900">${Number(product.price).toFixed(2)}</p>
        </div>
      </button>

      {hasActions && (
        <div className="mt-auto flex gap-2 border-t border-slate-100 p-2">
          {onAddToCart && (
            <button
              onClick={() => onAddToCart(product)}
              className="flex-1 rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Add to cart
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(product.id)}
              className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </li>
  )
}