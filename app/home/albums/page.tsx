"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, Disc3 } from "lucide-react"
import { albumApi } from "../../axios/axios"
import StarRating from "../../Components/StarRating"
import type { Album } from "../../types"

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    albumApi.all().then((items) => {
      if (!cancelled) setAlbums([...items].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0)))
    }).catch(() => { if (!cancelled) setError(true) }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return <main className="min-h-screen min-w-0 pb-36 pt-[92px] text-[var(--user-text)] lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
    <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[var(--wm-brand)]"><Disc3 size={15} aria-hidden="true" /> Artist releases</p><h1 className="text-4xl font-bold tracking-[-.045em] text-white sm:text-5xl">Albums</h1><p className="mt-3 text-sm text-white/55">Albums released by artists across Wonder Music, sorted by listener rating.</p></div>
        <Link href="/home" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-semibold text-white/75 hover:text-white"><ArrowLeft size={15} aria-hidden="true" /> Back home</Link>
      </header>
      {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[.9] animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.035]" />)}</div> : error ? <p role="alert" className="rounded-2xl border border-rose-300/15 bg-rose-300/[0.06] p-5 text-sm text-rose-200">Albums could not be loaded.</p> : albums.length === 0 ? <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-6 py-14 text-center"><Disc3 size={24} className="mx-auto text-[var(--wm-brand)]" /><h2 className="mt-3 text-lg font-semibold text-white">No public albums yet</h2><p className="mt-1 text-sm text-white/50">Released public albums will appear here.</p></div> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{albums.map((album) => <article key={album.id} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111414] transition hover:border-[var(--wm-brand)]/35">
        <div className="relative aspect-square overflow-hidden bg-white/[0.05]"><Image src={album.coverUrl || "/banner.jpg"} alt={`${album.title} cover`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover" /></div>
        <div className="p-4"><h2 className="truncate text-sm font-semibold text-white">{album.title}</h2><p className="mt-1 truncate text-xs text-white/50">{album.artistName || "Artist"}</p>{album.releaseDate && <p className="mt-1 text-xs text-white/35">Released {album.releaseDate}</p>}<div className="mt-3"><StarRating averageRating={album.averageRating} ratingCount={album.ratingCount} onRate={(rating) => albumApi.rate(album.id, rating)} /></div></div>
      </article>)}</div>}
    </div>
  </main>
}
