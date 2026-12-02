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
    console.debug(`[api] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, config.params ?? "")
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

export function getErrorMessage(error) {
  if (error?.code === "ECONNABORTED") return "The request took too long. Please try again."
  if (error?.response) {
    return error.response.data?.message || `Server error (${error.response.status}).`
  }
  if (error?.request) return "Network error. Check your connection and try again."
  return error?.message || "Something went wrong."
}