"use client"

import Image from "next/image"
import Link from "next/link"
import { memo, useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { http } from "../../axios/axios"
import StarRating from "../StarRating"
import { getErrorMessage } from "../../lib/errors"
import type { PageResponse, Playlist } from "../../types"

function HomeFeaturedPlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Playlist>>("/api/playlists", { params: { page: 0, size: 100 } })
      .then((response) => {
        if (cancelled) return
        setPlaylists([...response.content].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0)))
        setError("")
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err, "Featured playlists could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  return (
    <section aria-labelledby="home-featured-playlists-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Rated by listeners</p>
          <h2 id="home-featured-playlists-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Top rated playlists</h2>
        </div>
        <Link
          href="/home/playlists"
          prefetch
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          Browse playlists <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035]">
              <div className="aspect-[1.2] bg-white/[0.06] motion-safe:animate-pulse" />
              <div className="p-3.5"><div className="h-4 w-3/4 rounded bg-white/[0.08] motion-safe:animate-pulse" /></div>
            </div>
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-8 text-sm text-white/50">Featured playlists will appear here when available.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {playlists.slice(0, 4).map((playlist, index) => (
            <Link
              key={playlist.id ?? index}
              href={`/home/playlist?id=${encodeURIComponent(String(playlist.id ?? ""))}`}
              prefetch={false}
              className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.15] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42] motion-reduce:transform-none"
            >
              <div className="relative aspect-[1.2] overflow-hidden bg-[#17120f]">
                <Image
                  src={playlist.coverUrl || playlist.imageUrl || "/1.jpeg"}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-3.5">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-white">{playlist.name || playlist.title || "Untitled playlist"}</h3>
                  <p className="mt-1 truncate text-xs text-white/45">{playlist.description || "Explore this collection"}</p>
                  <div className="mt-2"><StarRating averageRating={playlist.averageRating} ratingCount={playlist.ratingCount} size={12} /></div>
                </div>
                <ArrowRight className="shrink-0 text-white/35 transition group-hover:translate-x-0.5 group-hover:text-[#ff815c]" size={17} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(HomeFeaturedPlaylists)
