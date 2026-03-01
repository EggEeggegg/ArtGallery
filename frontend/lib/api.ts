import { getToken } from "./auth"
import type {
  Artwork,
  ArtworkListResponse,
  Category,
  LoginResponse,
} from "./types"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(error.message || "Request failed")
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

// ─── Auth ───────────────────────────────────────────────────────────────────

export function login(username: string, password: string): Promise<LoginResponse> {
  return request("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  })
}

// ─── Public ─────────────────────────────────────────────────────────────────

export function getCategories(): Promise<Category[]> {
  return request("/api/v1/categories")
}

export function getArtworks(params?: {
  category_id?: string
  page?: number
  limit?: number
}): Promise<ArtworkListResponse> {
  const qs = new URLSearchParams()
  if (params?.category_id) qs.set("category_id", params.category_id)
  if (params?.page) qs.set("page", String(params.page))
  if (params?.limit) qs.set("limit", String(params.limit))
  const q = qs.toString()
  return request(`/api/v1/artworks${q ? `?${q}` : ""}`)
}

export function getArtwork(id: string): Promise<Artwork> {
  return request(`/api/v1/artworks/${id}`)
}

// ─── Admin: Categories ───────────────────────────────────────────────────────

export function createCategory(data: {
  name: string
  slug: string
  description?: string
  sort_order?: number
}): Promise<Category> {
  return request("/api/v1/admin/categories", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export function updateCategory(id: string, data: Partial<Category>): Promise<Category> {
  return request(`/api/v1/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export function deleteCategory(id: string): Promise<void> {
  return request(`/api/v1/admin/categories/${id}`, { method: "DELETE" })
}

// ─── Admin: Artworks ─────────────────────────────────────────────────────────

export function getAdminArtworks(params?: { page?: number; limit?: number }): Promise<ArtworkListResponse> {
  const qs = new URLSearchParams()
  if (params?.page) qs.set("page", String(params.page))
  if (params?.limit) qs.set("limit", String(params.limit))
  const q = qs.toString()
  return request(`/api/v1/admin/artworks${q ? `?${q}` : ""}`)
}

export function createArtwork(data: Partial<Artwork>): Promise<Artwork> {
  return request("/api/v1/admin/artworks", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export function updateArtwork(id: string, data: Partial<Artwork>): Promise<Artwork> {
  return request(`/api/v1/admin/artworks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export function deleteArtwork(id: string): Promise<void> {
  return request(`/api/v1/admin/artworks/${id}`, { method: "DELETE" })
}

export function togglePublish(id: string): Promise<Artwork> {
  return request(`/api/v1/admin/artworks/${id}/publish`, { method: "PATCH" })
}

export function reorderArtworks(updates: { id: string; sort_order: number }[]): Promise<void> {
  return request("/api/v1/admin/artworks/reorder", {
    method: "PATCH",
    body: JSON.stringify(updates),
  })
}

// ─── Upload ─────────────────────────────────────────────────────────────────

export async function presignUpload(filename: string, contentType: string): Promise<{
  upload_url: string
  image_key: string
  expires_in: number
}> {
  return request("/api/v1/admin/upload/presign", {
    method: "POST",
    body: JSON.stringify({ filename, content_type: contentType }),
  })
}

export async function uploadToR2(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  })
  if (!res.ok) throw new Error("Upload to R2 failed")
}
