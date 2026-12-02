import { useEffect, useState } from "react"
import axios from "axios"
import { fetchCategories } from "../api/products"

export function useCategories() {
  const [state, setState] = useState({ status: "loading", data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    fetchCategories({ signal: controller.signal })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState({ status: "error", data: null, error })
      })
    return () => controller.abort()
  }, [])

  return state
}