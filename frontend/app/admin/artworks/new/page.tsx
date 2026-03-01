import { ArtworkForm } from "@/components/admin/ArtworkForm"

export default function NewArtworkPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-medium text-neutral-100 mb-6">Upload Artwork</h1>
      <ArtworkForm />
    </div>
  )
}
