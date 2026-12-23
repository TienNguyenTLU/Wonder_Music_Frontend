"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Music2, Star } from "lucide-react"
import { toast } from "sonner"
import { http, songApi } from "../../../axios/axios"
import Player from "../../../Components/player"
import { getErrorMessage } from "../../../lib/errors"
import type { Song, SongRating, Track } from "../../../types"

const emptyRating: SongRating = { averageRating: 0, ratingCount: 0, userRating: null }

export default function SongDetailPage() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const [song, setSong] = useState<Song | null>(null)
  const [rating, setRating] = useState<SongRating>(emptyRating)
  const [loading, setLoading] = useState(true)
  const [savingRating, setSavingRating] = useState(false)
  const [hoverRating, setHoverRating] = useState<number | null>(null)
  const [track, setTrack] = useState<Track | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const [playToken, setPlayToken] = useState(0)
  const isAuthenticated = typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"))

  const loadRating = useCallback(async () => {
    if (!id) return
    try {
      setRating(await songApi.rating(id))
    } catch {
      setRating(emptyRating)
    }
  }, [id])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    Promise.all([
      http.get<Song>(`/api/songs/${id}`),
      songApi.rating(id).catch(() => emptyRating),
    ]).then(([songData, ratingData]) => {
      if (cancelled) return
      setSong(songData)
      setRating(ratingData)
    }).catch((error: unknown) => {
      if (!cancelled) toast.error(getErrorMessage(error, "Song could not be loaded"))
    }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  async function submitRating(value: number) {
    if (!id || savingRating) return
    if (!isAuthenticated) {
      toast.error("Please log in to rate this song")
      return
    }
    setSavingRating(true)
    try {
      setRating(await songApi.rate(id, value))
      toast.success("Your rating was saved")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not save your rating"))
    } finally {
      setSavingRating(false)
    }
  }

  function playSong() {
    if (!song) return
    setTrack({
      songId: song.id,
      src: song.fileUrl || "",
      title: song.title || song.songName || "Untitled",
      artist: song.artistName || song.artist?.name || "Unknown artist",
      cover: song.coverUrl || song.songCoverUrl || "/1.jpeg",
    })
    setAutoPlay(true)
    setPlayToken((token) => token + 1)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center text-white/60">Loading song…</div>
  if (!song) return <div className="mx-auto max-w-3xl px-6 pt-24 text-white"><p>Song not found.</p><Link href="/home/music" className="mt-4 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft size={16} /> Back to music</Link></div>

  const visibleRating = hoverRating ?? rating.userRating ?? 0

  return (
    <main className="min-h-screen px-5 pb-36 pt-20 text-white sm:px-10 lg:ml-[var(--sidebar-width,272px)] lg:pt-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/home/music" className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"><ArrowLeft size={16} /> Music library</Link>
        <section className="mt-7 grid gap-8 rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:p-9 md:grid-cols-[minmax(220px,320px)_1fr] md:items-center">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/5 shadow-2xl">
            {song.coverUrl || song.songCoverUrl ? <Image src={song.coverUrl || song.songCoverUrl || ""} alt={`${song.title || "Song"} cover`} fill sizes="(max-width: 768px) 80vw, 320px" className="object-cover" /> : <div className="grid h-full place-items-center text-white/30"><Music2 size={64} /></div>}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--user-primary)]">Song details</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{song.title || song.songName || "Untitled"}</h1>
            <p className="mt-2 text-white/60">{song.artistName || song.artist?.name || "Unknown artist"}</p>
            <p className="mt-2 text-xs text-white/40">Release date: {song.releaseDate || "—"}{song.createdAt ? ` · Uploaded ${new Date(song.createdAt).toLocaleDateString()}` : ""}</p>
            {song.description && <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/65">{song.description}</p>}
            <button type="button" onClick={playSong} className="mt-7 rounded-full bg-[var(--user-primary,#1ed760)] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110">Play song</button>

            <div className="mt-8 border-t border-white/10 pt-6">
              <h2 className="text-sm font-semibold">Community rating</h2>
              <div className="mt-2 flex items-center gap-2"><span className="text-2xl font-bold tabular-nums">{rating.ratingCount ? rating.averageRating.toFixed(1) : "—"}</span><span className="text-sm text-white/50">/ 5 · {rating.ratingCount} {rating.ratingCount === 1 ? "rating" : "ratings"}</span></div>
              <div className="mt-3 flex items-center gap-1" onMouseLeave={() => setHoverRating(null)}>
                {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" disabled={savingRating} onMouseEnter={() => setHoverRating(value)} onFocus={() => setHoverRating(value)} onBlur={() => setHoverRating(null)} onClick={() => void submitRating(value)} aria-label={`Rate ${value} ${value === 1 ? "star" : "stars"}`} aria-pressed={rating.userRating === value} className="rounded p-1 text-amber-300 transition hover:scale-110 disabled:cursor-wait disabled:opacity-50"><Star size={27} fill={value <= visibleRating ? "currentColor" : "transparent"} strokeWidth={1.8} /></button>)}
                <span className="ml-2 text-xs text-white/45">{rating.userRating ? `Your rating: ${rating.userRating}/5` : isAuthenticated ? "Select a rating" : "Log in to rate"}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      {track && <Player key={playToken} queue={[track]} autoPlay={autoPlay} offsetLeft="var(--sidebar-width)" />}
    </main>
  )
}
