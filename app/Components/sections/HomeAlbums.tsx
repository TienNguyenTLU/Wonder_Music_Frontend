"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { albumApi } from "../../axios/axios"
import StarRating from "../StarRating"
import type { Album } from "../../types"

export default function HomeAlbums() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    albumApi.all().then((items) => {
      if (!cancelled) setAlbums([...items].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0)))
    }).catch(() => {
      if (!cancelled) setAlbums([])
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return (
    <section aria-labelledby="home-albums-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Full stories, one release</p>
          <h2 id="home-albums-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Top rated albums</h2>
        </div>
        <Link href="/home/albums" prefetch className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]">
          Browse albums <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[.9] animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.035]" />)}</div> : albums.length === 0 ? <p className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-8 text-sm text-white/50">Released public albums will appear here.</p> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {albums.slice(0, 4).map((album) => <article key={album.id} className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035]">
            <div className="relative aspect-square overflow-hidden bg-[#17120f]"><Image src={album.coverUrl || "/banner.jpg"} alt="" fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" /></div>
            <div className="p-3.5"><h3 className="truncate text-sm font-semibold text-white">{album.title}</h3><p className="mt-1 truncate text-xs text-white/45">{album.artistName || "Artist"}</p><div className="mt-2"><StarRating averageRating={album.averageRating} ratingCount={album.ratingCount} size={12} onRate={(rating) => albumApi.rate(album.id, rating)} /></div></div>
          </article>)}
        </div>
      )}
    </section>
  )
}
