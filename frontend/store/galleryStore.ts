"use client"

import { create } from "zustand"
import type { Artwork } from "@/lib/types"

interface GalleryState {
  artworks: Artwork[]
  currentIndex: number
  direction: number  // 1 = forward, -1 = backward
  isInfoOpen: boolean

  setArtworks: (artworks: Artwork[]) => void
  navigateNext: () => void
  navigatePrev: () => void
  navigateTo: (index: number) => void
  toggleInfo: () => void
  closeInfo: () => void
}

export const useGalleryStore = create<GalleryState>((set, get) => ({
  artworks: [],
  currentIndex: 0,
  direction: 1,
  isInfoOpen: false,

  setArtworks: (artworks) => set({ artworks, currentIndex: 0 }),

  navigateNext: () => {
    const { artworks, currentIndex } = get()
    if (currentIndex < artworks.length - 1) {
      set({ currentIndex: currentIndex + 1, direction: 1 })
    }
  },

  navigatePrev: () => {
    const { currentIndex } = get()
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1, direction: -1 })
    }
  },

  navigateTo: (index) => {
    const { currentIndex, artworks } = get()
    if (index >= 0 && index < artworks.length) {
      set({ currentIndex: index, direction: index > currentIndex ? 1 : -1 })
    }
  },

  toggleInfo: () => set((s) => ({ isInfoOpen: !s.isInfoOpen })),
  closeInfo: () => set({ isInfoOpen: false }),
}))
