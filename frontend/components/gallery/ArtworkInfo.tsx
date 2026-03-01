"use client"

import { motion, AnimatePresence } from "motion/react"
import { useGalleryStore } from "@/store/galleryStore"
import type { Artwork } from "@/lib/types"
import { X } from "lucide-react"

interface Props {
  artwork: Artwork
}

export function ArtworkInfo({ artwork }: Props) {
  const { isInfoOpen, closeInfo } = useGalleryStore()

  return (
    <AnimatePresence>
      {isInfoOpen && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute top-0 right-0 h-full w-80 bg-black/90 backdrop-blur-sm p-8 flex flex-col border-l border-white/10"
        >
          <button
            onClick={closeInfo}
            className="self-end text-white/40 hover:text-white transition-colors mb-8"
          >
            <X size={20} />
          </button>

          <div className="flex-1 overflow-y-auto space-y-6">
            <div>
              <h2 className="text-white text-xl font-light tracking-wide leading-snug">
                {artwork.title}
              </h2>
              {artwork.category && (
                <p className="text-white/40 text-xs tracking-[0.2em] uppercase mt-2">
                  {artwork.category.name}
                </p>
              )}
            </div>

            {(artwork.year_created > 0 || artwork.medium || artwork.dimensions) && (
              <div className="space-y-2 text-sm">
                {artwork.year_created > 0 && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Year</span>
                    <span className="text-white/80">{artwork.year_created}</span>
                  </div>
                )}
                {artwork.medium && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Medium</span>
                    <span className="text-white/80 text-right max-w-[60%]">{artwork.medium}</span>
                  </div>
                )}
                {artwork.dimensions && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Size</span>
                    <span className="text-white/80">{artwork.dimensions}</span>
                  </div>
                )}
              </div>
            )}

            {artwork.description && (
              <p className="text-white/60 text-sm leading-relaxed">
                {artwork.description}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
