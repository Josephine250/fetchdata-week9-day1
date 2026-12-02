export default function Toast({ item }) {
  if (!item) return null
  const color = item.type === "error" ? "bg-red-700" : "bg-emerald-700"
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${color}`}
    >
      {item.message}
    </div>
  )
}