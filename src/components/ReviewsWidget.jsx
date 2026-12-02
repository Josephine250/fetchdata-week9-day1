import { useState } from "react"

export default function ReviewsWidget({ reviews = [] }) {
  const [crash, setCrash] = useState(false)

  // Crashing while rendering: only an Error Boundary can catch this
  if (crash) throw new Error("boom")

  return (
    <section aria-labelledby="reviews-heading" className="mt-5 border-t border-slate-200 pt-4">
      <h3 id="reviews-heading" className="font-semibold text-slate-900">Reviews</h3>

      <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={crash} onChange={(e) => setCrash(e.target.checked)} />
        Crash this widget on purpose (demo)
      </label>

      {reviews.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">No reviews yet for this product.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {reviews.map((r, i) => (
            <li key={`${r.reviewerEmail}-${i}`} className="text-sm">
              <p className="font-medium text-slate-900">
                {r.reviewerName} · {r.rating}/5
              </p>
              <p className="text-slate-600">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}