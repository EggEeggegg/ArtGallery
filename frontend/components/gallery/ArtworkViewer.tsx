"use client"

import { useEffect } from "react"
import { AnimatePresence, motion } from "motion/react"
import Image from "next/image"
import { useGalleryStore } from "@/store/galleryStore"
import type { Artwork } from "@/lib/types"
import { GalleryNav } from "./GalleryNav"
import { ArtworkInfo } from "./ArtworkInfo"

interface Props {
  initialArtworks: Artwork[]
}

const variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 80 : -80,
  }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -80 : 80,
  }),
}

export function ArtworkViewer({ initialArtworks }: Props) {
  const { artworks, currentIndex, direction, isInfoOpen, setArtworks, navigateNext, navigatePrev, toggleInfo } =
    useGalleryStore()

  useEffect(() => {
    setArtworks(initialArtworks)
  }, [initialArtworks, setArtworks])

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") navigateNext()
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") navigatePrev()
      if (e.key === "i" || e.key === "I") toggleInfo()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [navigateNext, navigatePrev, toggleInfo])

  const artwork = artworks[currentIndex]
  if (!artwork) return null

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* Background blur layer */}
      <AnimatePresence custom={direction} mode="sync">
        <motion.div
          key={`bg-${artwork.id}`}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {artwork.image_url && (
            <Image
              src={artwork.image_url}
              alt=""
              fill
              className="object-cover scale-110 blur-2xl opacity-20"
              priority
              unoptimized
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Main artwork */}
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={artwork.id}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute inset-0 flex items-center justify-center p-8 md:p-16"
        >
          {artwork.image_url ? (
            <div className="relative max-h-full max-w-full">
              <Image
                src={artwork.image_url}
                alt={artwork.title}
                width={artwork.width_px || 1200}
                height={artwork.height_px || 900}
                className="max-h-[80vh] max-w-[90vw] w-auto h-auto object-contain shadow-2xl"
                priority
                unoptimized
              />
            </div>
          ) : (
            <div className="w-96 h-96 bg-neutral-800 flex items-center justify-center rounded">
              <span className="text-neutral-500 text-sm">No image</span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <GalleryNav />

      {/* Info toggle button */}
      <button
        onClick={toggleInfo}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors text-xs tracking-[0.3em] uppercase"
      >
        {isInfoOpen ? "close" : artwork.title}
      </button>

      {/* Progress dots */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5">
        {artworks.map((_, i) => (
          <button
            key={i}
            onClick={() => useGalleryStore.getState().navigateTo(i)}
            className={`w-1 h-1 rounded-full transition-all duration-300 ${
              i === currentIndex ? "bg-white w-4" : "bg-white/30"
            }`}
          />
        ))}
      </div>

      {/* Artwork info panel */}
      <ArtworkInfo artwork={artwork} />
    </div>
  )
}
