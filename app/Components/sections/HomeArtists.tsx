"use client"

import Image from "next/image"
import Link from "next/link"
import { memo, useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { http } from "../../axios/axios"
import { getErrorMessage } from "../../lib/errors"
import type { Artist, PageResponse } from "../../types"

function HomeArtists() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Artist>>("/api/artists", { params: { page: 0, size: 4 } })
      .then((response) => {
        if (cancelled) return
        setArtists(response.content)
        setError("")
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err, "Artists could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  return (
    <section aria-labelledby="home-artists-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Behind every sound is a story</p>
          <h2 id="home-artists-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Meet the artists</h2>
        </div>
        <Link
          href="/home/artists"
          prefetch
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          All artists <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div className="h-14 w-14 shrink-0 rounded-full bg-white/[0.07] motion-safe:animate-pulse" />
              <div className="min-w-0 flex-1">
                <div className="h-4 w-3/4 rounded bg-white/[0.08] motion-safe:animate-pulse" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/[0.06] motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : artists.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-8 text-sm text-white/50">Artist profiles will appear here when available.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {artists.slice(0, 4).map((artist) => (
            <Link
              key={artist.id ?? artist.name}
              href={artist.id ? `/home/artist/${encodeURIComponent(String(artist.id))}` : "/home/artists"}
              prefetch={false}
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 transition hover:border-white/[0.14] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42]"
            >
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#17120f] ring-1 ring-white/10">
                <Image
                  src={artist.avatarUrl || "/avatar-default.svg"}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">{artist.name}</span>
                <span className="mt-1 block truncate text-xs text-white/45">{artist.bio || "Explore their music"}</span>
              </span>
              <ArrowRight className="ml-auto shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-[#ff815c]" size={17} aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(HomeArtists)
