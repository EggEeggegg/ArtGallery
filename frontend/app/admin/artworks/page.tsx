import { ArtworkTable } from "@/components/admin/ArtworkTable"

export default function ArtworksPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-medium text-neutral-100">Artworks</h1>
        <a
          href="/admin/artworks/new"
          className="px-4 py-2 bg-white text-black text-sm rounded hover:bg-neutral-100 transition-colors"
        >
          + Upload
        </a>
      </div>
      <ArtworkTable />
    </div>
  )
}
