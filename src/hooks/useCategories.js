import { useCallback, useEffect, useState } from "react"
import axios from "axios"
import { fetchCategories } from "../api/products"

export function useCategories() {
  const [state, setState] = useState({ status: "loading", data: null, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: "loading", data: null, error: null })

    fetchCategories({ signal: controller.signal })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState({ status: "error", data: null, error })
      })

    return () => controller.abort()
  }, [reloadKey])

  const refetch = useCallback(() => setReloadKey((k) => k + 1), [])

  return { ...state, refetch }
}