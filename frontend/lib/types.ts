export interface Category {
  id: string
  name: string
  slug: string
  description: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Artwork {
  id: string
  title: string
  description: string
  category_id: string | null
  image_key: string
  image_url: string
  width_px: number
  height_px: number
  year_created: number
  medium: string
  dimensions: string
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
  category?: Category
}

export interface ArtworkListResponse {
  data: Artwork[]
  total: number
  page: number
  limit: number
}

export interface LoginResponse {
  token: string
  expires_at: string
}
