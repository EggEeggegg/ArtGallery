"use client"

import { useGalleryStore } from "@/store/galleryStore"
import { ChevronLeft, ChevronRight } from "lucide-react"

export function GalleryNav() {
  const { artworks, currentIndex, navigateNext, navigatePrev } = useGalleryStore()

  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < artworks.length - 1

  return (
    <>
      {/* Left arrow */}
      <button
        onClick={navigatePrev}
        disabled={!hasPrev}
        className={`absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-200 ${
          hasPrev
            ? "text-white/70 hover:text-white hover:bg-white/10"
            : "text-white/10 cursor-default"
        }`}
        aria-label="Previous artwork"
      >
        <ChevronLeft size={28} strokeWidth={1.5} />
      </button>

      {/* Right arrow */}
      <button
        onClick={navigateNext}
        disabled={!hasNext}
        className={`absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all duration-200 ${
          hasNext
            ? "text-white/70 hover:text-white hover:bg-white/10"
            : "text-white/10 cursor-default"
        }`}
        aria-label="Next artwork"
      >
        <ChevronRight size={28} strokeWidth={1.5} />
      </button>

      {/* Counter */}
      <div className="absolute top-6 right-6 text-white/40 text-xs tracking-widest">
        {String(currentIndex + 1).padStart(2, "0")} / {String(artworks.length).padStart(2, "0")}
      </div>
    </>
  )
}
