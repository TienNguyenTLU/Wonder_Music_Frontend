"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, ListMusic, Music2 } from "lucide-react"
import { toast } from "sonner"
import { http } from "../../axios/axios"
import { getErrorMessage } from "../../lib/errors"
import type { PageResponse, Playlist } from "../../types"

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      http.get<PageResponse<Playlist>>("/api/playlists", { params: { page: 0, size: 40 } }),
      http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } }),
    ])
      .then(([publicResult, ownResult]) => {
        if (cancelled) return
        if (publicResult.status === "fulfilled") setPlaylists(publicResult.value.content)
        else toast.error(getErrorMessage(publicResult.reason, "Community playlists could not be loaded."))
        if (ownResult.status === "fulfilled") setMyPlaylists(ownResult.value.content)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return (
    <main className="min-h-screen min-w-0 pb-36 pt-[92px] text-[var(--user-text)] lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
        <header className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[var(--wm-brand)]"><ListMusic size={15} aria-hidden="true" /> Community collections</p><h1 className="text-4xl font-bold tracking-[-.045em] text-white sm:text-5xl">Playlists</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/55">Collections made by listeners. Find a mood, press play, and see where it takes you.</p></div>
          <Link href="/home" className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-white/10 px-4 text-sm font-semibold text-white/75 transition hover:border-[var(--wm-brand)]/40 hover:text-white">Back to home <ArrowRight size={15} aria-hidden="true" /></Link>
        </header>
        {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[.82] animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.035]" />)}</div> : <>
          {myPlaylists.length > 0 && <section className="mb-12"><h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Your playlists</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{myPlaylists.map((playlist, index) => <PlaylistCard key={playlist.id ?? index} playlist={playlist} />)}</div></section>}
          <section><h2 className="mb-4 text-xl font-semibold tracking-tight text-white">From the community</h2>{playlists.length === 0 ? <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-6 py-14 text-center"><Music2 size={24} className="mx-auto text-[var(--wm-brand)]" aria-hidden="true" /><h3 className="mt-3 text-lg font-semibold text-white">No public playlists yet</h3><p className="mt-1 text-sm text-white/50">Check back later for new collections.</p></div> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{playlists.map((playlist, index) => <PlaylistCard key={playlist.id ?? index} playlist={playlist} />)}</div>}</section>
        </>}
      </div>
    </main>
  )
}

function PlaylistCard({ playlist }: { playlist: Playlist }) {
  return <Link href={`/home/playlist?id=${encodeURIComponent(String(playlist.id ?? ""))}`} className="group rounded-2xl border border-white/[0.08] bg-[#111414] p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--wm-brand)]/40 hover:bg-[#171a19] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--wm-brand)]">
    <div className="relative aspect-square overflow-hidden rounded-xl bg-white/[0.06]"><Image src={playlist.coverUrl || playlist.imageUrl || "/banner.jpg"} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" /><span className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-[var(--wm-brand)] text-[#1a0d08] opacity-0 shadow-lg transition group-hover:opacity-100"><Music2 size={18} fill="currentColor" aria-hidden="true" /></span></div>
    <h2 className="mt-3 truncate text-sm font-semibold text-white">{playlist.name || playlist.title || "Untitled playlist"}</h2><p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-white/48">{playlist.description || "A collection from the Wonder Music community."}</p>
  </Link>
}
