"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { getAdminArtworks, deleteArtwork, togglePublish } from "@/lib/api"
import type { Artwork } from "@/lib/types"

export function ArtworkTable() {
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)

  const fetchArtworks = async () => {
    try {
      const res = await getAdminArtworks({ limit: 100 })
      setArtworks(res.data ?? [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchArtworks() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this artwork?")) return
    await deleteArtwork(id)
    setArtworks((prev) => prev.filter((a) => a.id !== id))
  }

  const handleToggle = async (id: string) => {
    const updated = await togglePublish(id)
    setArtworks((prev) => prev.map((a) => (a.id === id ? updated : a)))
  }

  if (loading) return <p className="text-neutral-500 text-sm">Loading...</p>
  if (artworks.length === 0) return (
    <p className="text-neutral-500 text-sm">
      No artworks yet.{" "}
      <Link href="/admin/artworks/new" className="text-white underline">Upload one</Link>
    </p>
  )

  return (
    <div className="space-y-1">
      {artworks.map((artwork) => (
        <div
          key={artwork.id}
          className="flex items-center gap-4 p-3 rounded bg-neutral-900 hover:bg-neutral-800/80 transition-colors"
        >
          {/* Thumbnail */}
          <div className="w-12 h-12 rounded overflow-hidden bg-neutral-800 shrink-0">
            {artwork.image_url ? (
              <Image
                src={artwork.image_url}
                alt={artwork.title}
                width={48}
                height={48}
                className="w-full h-full object-cover"
                unoptimized
              />
            ) : (
              <div className="w-full h-full bg-neutral-700" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-neutral-100 text-sm truncate">{artwork.title}</p>
            <p className="text-neutral-500 text-xs">
              {artwork.category?.name ?? "Uncategorized"}
              {artwork.year_created > 0 && ` · ${artwork.year_created}`}
            </p>
          </div>

          {/* Published badge */}
          <span
            className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
              artwork.is_published
                ? "bg-green-950 text-green-400"
                : "bg-neutral-800 text-neutral-500"
            }`}
          >
            {artwork.is_published ? "Published" : "Draft"}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleToggle(artwork.id)}
              className="text-xs text-neutral-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/10"
            >
              {artwork.is_published ? "Unpublish" : "Publish"}
            </button>
            <Link
              href={`/admin/artworks/${artwork.id}`}
              className="text-xs text-neutral-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/10"
            >
              Edit
            </Link>
            <button
              onClick={() => handleDelete(artwork.id)}
              className="text-xs text-neutral-600 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-950/30"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
