import { useCallback, useEffect, useState } from "react"
import axios from "axios"
import { fetchProducts, fetchProductsByCategory } from "../api/products"

export function useProducts({ category = "", limit = 12, skip = 0 } = {}) {
  const [state, setState] = useState({ status: "loading", data: null, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const options = { limit, skip, signal: controller.signal }

    // inputs changed -> show loading again
    setState((s) => ({ ...s, status: "loading", error: null }))

    const request = category
      ? fetchProductsByCategory(category, options)
      : fetchProducts(options)

    request
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState((s) => ({ ...s, status: "error", error }))
      })

    return () => controller.abort()
  }, [category, limit, skip, reloadKey])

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