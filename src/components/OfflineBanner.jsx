import { useOnlineStatus } from "../hooks/useOnlineStatus"

export default function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <div role="status" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
      ⚠️ You're offline. Some information may be out of date.
    </div>
  )
}