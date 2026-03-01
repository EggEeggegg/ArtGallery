import { ArtworkForm } from "@/components/admin/ArtworkForm"

export default async function EditArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-medium text-neutral-100 mb-6">Edit Artwork</h1>
      <ArtworkForm artworkId={id} />
    </div>
  )
}
