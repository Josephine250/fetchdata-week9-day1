export function getSearchParam(name, fallback) {
  return new URLSearchParams(window.location.search).get(name) ?? fallback
}

// Pass null/"" to remove a param. Uses replaceState so Back isn't flooded.
export function setSearchParams(values) {
  const url = new URL(window.location.href)
  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === undefined || value === "") url.searchParams.delete(key)
    else url.searchParams.set(key, value)
  }
  window.history.replaceState(null, "", url)
}