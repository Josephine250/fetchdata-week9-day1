// Tiny toast helper: toast("Saved") and toast.error("Failed")
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export function useToast() {
  const [item, setItem] = useState(null)
  const timer = useRef(null)

  const show = useCallback((message, type) => {
    clearTimeout(timer.current)
    setItem({ message, type })
    timer.current = setTimeout(() => setItem(null), 3500)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const toast = useMemo(() => {
    const fn = (message) => show(message, "success")
    fn.error = (message) => show(message, "error")
    return fn
  }, [show])

  return { item, toast }
}