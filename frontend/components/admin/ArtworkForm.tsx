"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { createArtwork, updateArtwork, getCategories, getAdminArtworks } from "@/lib/api"
import type { Category } from "@/lib/types"
import { ImageUploader } from "./ImageUploader"

const schema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  category_id: z.string().optional(),
  year_created: z.number().optional(),
  medium: z.string().optional(),
  dimensions: z.string().optional(),
  is_published: z.boolean().optional(),
})
type ArtworkFormData = z.infer<typeof schema>

interface Props {
  artworkId?: string
}

export function ArtworkForm({ artworkId }: Props) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [imageKey, setImageKey] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [error, setError] = useState("")

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ArtworkFormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_published: false },
  })

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})

    if (artworkId) {
      getAdminArtworks({ limit: 100 }).then((res) => {
        const artwork = res.data.find((a) => a.id === artworkId)
        if (artwork) {
          reset({
            title: artwork.title,
            description: artwork.description,
            category_id: artwork.category_id ?? "",
            year_created: artwork.year_created || undefined,
            medium: artwork.medium,
            dimensions: artwork.dimensions,
            is_published: artwork.is_published,
          })
          setImageKey(artwork.image_key)
          setImageUrl(artwork.image_url)
        }
      }).catch(() => {})
    }
  }, [artworkId, reset])

  const onSubmit = async (data: ArtworkFormData) => {
    setError("")
    try {
      const payload = {
        ...data,
        category_id: data.category_id || null,
        image_key: imageKey,
        image_url: imageUrl,
      }

      if (artworkId) {
        await updateArtwork(artworkId, payload)
      } else {
        await createArtwork(payload)
      }
      router.push("/admin/artworks")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
    }
  }

  const inputClass = "w-full bg-neutral-900 border border-neutral-700 text-neutral-100 placeholder-neutral-500 px-3 py-2.5 rounded text-sm focus:outline-none focus:border-neutral-400 transition-colors"
  const labelClass = "block text-xs text-neutral-400 mb-1.5"

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Image upload */}
      <div>
        <label className={labelClass}>Image</label>
        <ImageUploader
          onUpload={(key) => setImageKey(key)}
          currentImageUrl={imageUrl}
        />
      </div>

      {/* Title */}
      <div>
        <label className={labelClass}>Title *</label>
        <input {...register("title")} placeholder="Artwork title" className={inputClass} />
        {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>Description</label>
        <textarea
          {...register("description")}
          rows={3}
          placeholder="Optional description"
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Category */}
      <div>
        <label className={labelClass}>Category</label>
        <select {...register("category_id")} className={inputClass}>
          <option value="">— No category —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Year / Medium / Dimensions */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelClass}>Year</label>
          <input
            {...register("year_created", { valueAsNumber: true })}
            type="number"
            placeholder="2024"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Medium</label>
          <input {...register("medium")} placeholder="Oil on canvas" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Dimensions</label>
          <input {...register("dimensions")} placeholder="80×60 cm" className={inputClass} />
        </div>
      </div>

      {/* Published */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          {...register("is_published")}
          type="checkbox"
          className="w-4 h-4 rounded accent-white"
        />
        <span className="text-sm text-neutral-300">Publish immediately</span>
      </label>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-white text-black text-sm rounded hover:bg-neutral-100 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : artworkId ? "Save changes" : "Create artwork"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2.5 text-neutral-400 text-sm hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
