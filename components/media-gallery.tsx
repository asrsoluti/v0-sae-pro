"use client"

import { X, Play } from "lucide-react"
import { ImageIcon, VideoIcon } from "lucide-react"
import type { CapturedMedia } from "@/hooks/use-camera"
import { useState } from "react"

interface MediaGalleryProps {
  media: CapturedMedia[]
  onRemove: (id: string) => void
}

export function MediaGallery({ media, onRemove }: MediaGalleryProps) {
  const [previewMedia, setPreviewMedia] = useState<CapturedMedia | null>(null)

  if (media.length === 0) return null

  return (
    <>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {media.map((item) => (
          <div key={item.id} className="group relative aspect-square overflow-hidden rounded-lg">
            {item.type === "photo" ? (
              <img
                src={item.url || "/placeholder.svg"}
                alt="Foto capturada"
                className="h-full w-full cursor-pointer object-cover transition-transform group-hover:scale-105"
                onClick={() => setPreviewMedia(item)}
              />
            ) : (
              <div className="relative h-full w-full cursor-pointer" onClick={() => setPreviewMedia(item)}>
                <video src={item.url} className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Play className="h-8 w-8 text-white" fill="white" />
                </div>
              </div>
            )}

            {/* Type badge */}
            <div className="absolute left-1 top-1 rounded bg-black/50 p-1">
              {item.type === "photo" ? (
                <ImageIcon className="h-3 w-3 text-white" />
              ) : (
                <VideoIcon className="h-3 w-3 text-white" />
              )}
            </div>

            {/* Remove button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRemove(item.id)
              }}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500/80 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setPreviewMedia(null)}
        >
          <button
            onClick={() => setPreviewMedia(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {previewMedia.type === "photo" ? (
            <img
              src={previewMedia.url || "/placeholder.svg"}
              alt="Preview"
              className="max-h-full max-w-full rounded-lg object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <video
              src={previewMedia.url}
              controls
              autoPlay
              className="max-h-full max-w-full rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      )}
    </>
  )
}
