import { useCallback, useEffect, useState } from "react"
import axios from "axios"
import { fetchProducts, fetchProductsByCategory, searchProducts } from "../api/products"

// One `status` value: "loading" (first load, no data) | "success" | "error"
// plus `isFetching` (a request is in flight). With old data + isFetching = "refreshing".
// status "error" + data = "stale-with-error" (refresh failed, old data still shown).
export function useProducts({ category = "", q = "", limit = 12, skip = 0 } = {}) {
  const [state, setState] = useState({ status: "loading", data: null, error: null, isFetching: true })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const options = { limit, skip, signal: controller.signal }

    // Inputs changed: if we already have data, KEEP it (refreshing).
    // Only show the loading skeleton when there is nothing to show yet.
    setState((s) =>
      s.data
        ? { ...s, status: "success", error: null, isFetching: true }
        : { status: "loading", data: null, error: null, isFetching: true }
    )

    let request
    if (q) request = searchProducts(q, options)
    else if (category) request = fetchProductsByCategory(category, options)
    else request = fetchProducts(options)

    request
      .then((data) => setState({ status: "success", data, error: null, isFetching: false }))
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState((s) => ({ ...s, status: "error", error, isFetching: false }))
      })

    return () => controller.abort()
  }, [category, q, limit, skip, reloadKey])

  const refetch = useCallback(() => setReloadKey((k) => k + 1), [])

  // Lets the component that OWNS the data update the list after a mutation
  const setProducts = useCallback((updater) => {
    setState((s) => {
      if (!s.data) return s
      const products = typeof updater === "function" ? updater(s.data.products) : updater
      return { ...s, data: { ...s.data, products } }
    })
  }, [])

  return { ...state, refetch, setProducts }
}