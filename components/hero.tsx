"use client"

import Link from "next/link"
import { Chrome, Play, X } from "lucide-react"
import { useState, useCallback, useEffect } from "react"

export function Hero() {
  const [isVideoOpen, setIsVideoOpen] = useState(false)

  const openVideo = useCallback(() => {
    setIsVideoOpen(true)
  }, [])

  const closeVideo = useCallback(() => {
    setIsVideoOpen(false)
  }, [])

  useEffect(() => {
    if (isVideoOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isVideoOpen])

  return (
    <>
      <section className="flex min-h-screen flex-col items-center justify-center bg-background px-5 pt-20 text-center sm:px-6">
        <div className="mx-auto w-full max-w-4xl">
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-7xl lg:text-8xl">
            Never buy the wrong size again.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-foreground/70 sm:mt-8 sm:text-lg md:text-xl">
            Enter your measurements once, and Butter highlights the best size for
            you on every product page — so you never have to guess again.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:mt-12 sm:flex-row sm:gap-4">
            <Link
              href="#"
              className="flex w-full items-center justify-center gap-3 rounded-full bg-foreground px-8 py-4 text-base font-semibold text-background transition-opacity hover:opacity-90 sm:w-auto"
            >
              <Chrome className="h-5 w-5" />
              {"Add to Chrome — It's Free"}
            </Link>
            <button
              onClick={openVideo}
              className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground/20 px-8 py-4 text-base font-semibold text-foreground transition-colors hover:border-foreground/40 sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" />
              See How It Works
            </button>
          </div>
        </div>
      </section>

      {isVideoOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm sm:p-6"
          onClick={closeVideo}
          role="dialog"
          aria-modal="true"
          aria-label="Video demonstration"
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeVideo}
              className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground transition-opacity hover:opacity-80"
              aria-label="Close video"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative w-full overflow-hidden rounded-2xl bg-foreground" style={{ paddingBottom: "56.25%" }}>
              <iframe
                className="absolute inset-0 h-full w-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0"
                title="How Butter Works"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
