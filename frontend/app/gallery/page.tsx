import { getArtworks } from "@/lib/api"
import { ArtworkViewer } from "@/components/gallery/ArtworkViewer"
import type { Artwork } from "@/lib/types"

export const revalidate = 60 // revalidate every 60 seconds

export default async function GalleryPage() {
  let artworks: Artwork[] = []
  try {
    const res = await getArtworks({ limit: 100 })
    artworks = res.data ?? []
  } catch {
    // Backend might not be running in dev
  }

  if (artworks.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-white/30 text-sm tracking-widest uppercase">No artworks yet</p>
      </div>
    )
  }

  return <ArtworkViewer initialArtworks={artworks} />
}
