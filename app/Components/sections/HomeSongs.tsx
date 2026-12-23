"use client"

import Image from "next/image"
import Link from "next/link"
import { memo, useEffect, useState } from "react"
import { ArrowRight, Play } from "lucide-react"
import { http } from "../../axios/axios"
import { getErrorMessage } from "../../lib/errors"
import type { PageResponse, Song } from "../../types"

type HomeSongsProps = {
  onPlay: (songs: Song[], index: number) => void
}

function HomeSongs({ onPlay }: HomeSongsProps) {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Song>>("/api/songs", { params: { page: 0, size: 12 } })
      .then((response) => {
        if (cancelled) return
        setSongs(response.content)
        setError("")
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err, "Recommended tracks could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  return (
    <section aria-labelledby="home-songs-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Press play on something new</p>
          <h2 id="home-songs-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">A few good places to start</h2>
        </div>
        <Link
          href="/home/music"
          prefetch
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          All music <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-2xl bg-white/[0.035] p-3">
              <div className="aspect-square rounded-xl bg-white/[0.06] motion-safe:animate-pulse" />
              <div className="mt-3 h-4 w-3/4 rounded bg-white/[0.08] motion-safe:animate-pulse" />
              <div className="mt-2 h-3 w-1/2 rounded bg-white/[0.06] motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
      ) : songs.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-8 text-sm text-white/50">No tracks are available yet. Check back soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {songs.slice(0, 12).map((song, index) => {
            const title = song.title || song.songName || "Untitled track"
            const artist = song.artistName || song.artist?.name || "Unknown artist"
            const canPlay = Boolean(song.fileUrl)

            return (
              <article
                key={song.id ?? index}
                className="group min-w-0 rounded-2xl border border-transparent bg-white/[0.025] p-3 transition duration-200 hover:border-white/[0.08] hover:bg-white/[0.055]"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-[#17120f]">
                  <Image
                    src={song.coverUrl || song.songCoverUrl || "/1.jpeg"}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70" />
                  <button
                    type="button"
                    onClick={() => onPlay(songs, index)}
                    disabled={!canPlay}
                    aria-label={canPlay ? `Play ${title} by ${artist}` : `${title} is unavailable for playback`}
                    title={canPlay ? `Play ${title}` : "Audio file unavailable"}
                    className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-0 place-items-center rounded-full bg-[#f16b42] text-[#190d08] shadow-[0_6px_24px_rgba(0,0,0,0.35)] transition duration-200 hover:scale-105 hover:bg-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/40 disabled:text-black/50 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <Play size={17} fill="currentColor" aria-hidden="true" />
                  </button>
                </div>
                <h3 className="mt-3 truncate text-sm font-semibold text-white" title={title}><Link href={`/home/song/${song.id}`} className="hover:text-[var(--user-primary)] hover:underline">{title}</Link></h3>
                <p className="mt-1 truncate text-xs text-white/45" title={artist}>{artist}</p>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default memo(HomeSongs)
