// Pure async functions, no React
import { api } from "./client"

export async function fetchProducts({ limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get("/products", { params: { limit, skip }, signal })
  return data // { products, total, skip, limit }
}

export async function fetchProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}`, { signal })
  return data
}

export async function fetchCategories({ signal } = {}) {
  const { data } = await api.get("/products/category-list", { signal })
  return data // ["beauty", "fragrances", ...]
}

export async function fetchProductsByCategory(category, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get(`/products/category/${encodeURIComponent(category)}`, {
    params: { limit, skip },
    signal,
  })
  return data // { products, total, skip, limit }
}

export async function searchProducts(query, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get("/products/search", { params: { q: query, limit, skip }, signal })
  return data // { products, total, skip, limit }
}

export async function createProduct(product) {
  const { data } = await api.post("/products/add", product)
  return data // DummyJSON simulates this: nothing is really saved
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`)
  return data // DummyJSON simulates this: nothing is really deleted
}

// ---- Used only by the States gallery to test real error responses ----

// A real 404 from the API (a product that doesn't exist)
export async function fetchMissingProduct() {
  const { data } = await api.get("/products/99999")
  return data
}

// A real 500 response (absolute URL, so baseURL is ignored)
export async function fetchServerError() {
  const { data } = await api.get("https://httpstat.us/500")
  return data
}