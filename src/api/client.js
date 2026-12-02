// Axios instance + interceptors (Week 6)
import axios from "axios"

export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
})

// Request interceptor: runs before every request
api.interceptors.request.use((config) => {
  config.headers.Accept = "application/json"
  if (import.meta.env.DEV) {
    console.debug(`[api] ${config.method?.toUpperCase()} ${config.url}`, config.params ?? "")
  }
  return config
})

// Response interceptor: runs after every response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Cancelled requests (AbortController) must pass through untouched
    // so that axios.isCancel(error) still works in the hooks.
    if (axios.isCancel(error)) return Promise.reject(error)
    error.userMessage = getErrorMessage(error)
    return Promise.reject(error)
  }
)

// A good error message answers: what happened? is my data safe? what can I do?
// Never show technical text like "Request failed with status code 500".
export function getErrorMessage(error) {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return "The server took too long to respond. Nothing you entered has been lost. Please try again."
  }

  if (error?.response) {
    const status = error.response.status
    if (status === 404) {
      return "We couldn't find what you were looking for. It may have been removed."
    }
    if (status === 429) {
      return "There are too many requests right now. Please wait a moment and try again."
    }
    if (status >= 500) {
      return "We couldn't load this because our server had a problem. Nothing you entered has been lost. Please try again."
    }
    return "Something went wrong with this request. Please try again."
  }

  if (error?.request) {
    return navigator.onLine === false
      ? "You seem to be offline. Check your connection, then try again."
      : "We couldn't reach the server. Check your connection, then try again."
  }

  return "Something went wrong. Please try again."
}