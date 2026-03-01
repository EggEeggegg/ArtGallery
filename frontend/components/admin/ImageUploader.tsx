"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import Image from "next/image"
import { presignUpload, uploadToR2 } from "@/lib/api"

interface Props {
  onUpload: (imageKey: string) => void
  currentImageUrl?: string
}

export function ImageUploader({ onUpload, currentImageUrl }: Props) {
  const [preview, setPreview] = useState<string | null>(currentImageUrl ?? null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState("")

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setPreview(URL.createObjectURL(file))
    setUploading(true)
    setProgress("Getting upload URL...")

    try {
      const { upload_url, image_key } = await presignUpload(file.name, file.type)
      setProgress("Uploading to storage...")
      await uploadToR2(upload_url, file)
      setProgress("Done!")
      onUpload(image_key)
    } catch (e) {
      setProgress("Upload failed")
      console.error(e)
    } finally {
      setUploading(false)
    }
  }, [onUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    disabled: uploading,
  })

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
          isDragActive
            ? "border-white/40 bg-white/5"
            : "border-neutral-700 hover:border-neutral-500"
        } ${uploading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input {...getInputProps()} />

        {preview ? (
          <div className="relative h-48 rounded-lg overflow-hidden">
            <Image
              src={preview}
              alt="Preview"
              fill
              className="object-contain"
              unoptimized
            />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <span className="text-white text-xs">Click or drop to replace</span>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-neutral-400 text-sm">
              {isDragActive ? "Drop image here" : "Click or drag image here"}
            </p>
            <p className="text-neutral-600 text-xs mt-1">JPG, PNG, WEBP</p>
          </div>
        )}
      </div>

      {uploading && (
        <p className="text-neutral-400 text-xs">{progress}</p>
      )}
    </div>
  )
}
