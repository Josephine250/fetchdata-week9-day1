export default function EmptyState({ icon = "📦", title, description, action }) {
  return (
    <div className="mx-auto max-w-sm py-12 text-center">
      <p className="text-4xl" aria-hidden="true">{icon}</p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-slate-600">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}