import { useEffect, useState } from "react"

// Returns true only after `flag` has stayed true for `delay` ms,
// so fast responses never flash a loader.
export function useDelayedFlag(flag, delay = 300) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!flag) {
      setShow(false)
      return
    }
    const id = setTimeout(() => setShow(true), delay)
    return () => clearTimeout(id)
  }, [flag, delay])

  return show
}