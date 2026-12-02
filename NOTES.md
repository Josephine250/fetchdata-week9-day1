# NOTES.md — Reflection: limits of useEffect fetching

Things I noticed while building the mini-shop data layer:

1. **No caching.** Go to page 2, then back to page 1: page 1 is downloaded again and
   the spinner shows again, even though I already had that data a moment ago.
   The same happens when switching categories and coming back.

2. **No deduplication / duplicated fetches.** The Home page and the Products page each call
   `useCategories` separately, so `/products/category-list` is requested again every time
   I switch tabs. If three components needed the same data, I'd get three requests.

3. **No background refresh.** If the data changed on the server, my screen would stay
   stale until I changed an input or reloaded.

4. **No retry with backoff.** A failed request only shows an error and a manual
   "Try again" button.

5. **No pagination helper.** When I click "Next", the list is replaced by a spinner
   instead of keeping the old page visible while the new one loads.

6. **No mutation + invalidation.** After "Add product", I only prepend the response to local
   state. If I change page/category and come back (or reload), the added product is gone.
   Optimistic delete needed manual snapshot + rollback code.

7. **Repeated boilerplate.** Every hook repeats status/data/error state, AbortController,
   the axios.isCancel check and cleanup.

8. **No DevTools for the cache.** I can't inspect what data I have or how old it is.

These are the problems TanStack Query (React Query) solves — Wednesday's topic.

## Network waterfall screenshots

DevTools → Network, throttling "Fast 3G":
- Before (nested): open `/?mode=waterfall`
- After (parallel): open `/`