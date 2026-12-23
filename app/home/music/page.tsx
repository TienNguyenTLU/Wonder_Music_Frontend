"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { http } from "../../axios/axios"
import Player from "../../Components/player"
import Link from "next/link"
import { Play } from "lucide-react"
import type { PageResponse, Song, Track } from "../../types"

type SectionProps = {
  title: string
  items: Song[]
  link: string
  loading: boolean
  onPlay: (song: Song) => void
}

function Section({ title, items, link, loading, onPlay }: SectionProps) {
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <Link href={link} className="text-sm font-semibold text-white/60 hover:text-white hover:underline transition">
          View More
        </Link>
      </div>

      {items.length === 0 && !loading && <div className="text-white/50">No songs found.</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {items.map((song, i) => (
          <div
            key={song.id ?? i}
            className="group bg-[#181818] hover:bg-[#282828] p-4 rounded-lg transition duration-300 cursor-pointer flex flex-col"
            onClick={() => onPlay(song)}
          >
            <div className="relative w-full aspect-square rounded-md overflow-hidden mb-4 shadow-lg">
              <Image
                src={song.coverUrl || song.songCoverUrl || "/1.jpeg"}
                alt={song.title || song.songName || "Song"}
                fill
                sizes="(max-width: 768px) 50vw, 16vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center translate-y-2 group-hover:translate-y-0">
                <div className="bg-green-500 rounded-full p-3 shadow-xl hover:scale-105 transition transform">
                  <Play fill="black" className="text-black ml-1" width={20} height={20} />
                </div>
              </div>
            </div>
            <div className="min-h-[48px]">
              <h3 className="font-bold text-white truncate mb-1" title={song.title || song.songName}>
                <Link href={`/home/song/${song.id}`} onClick={(event) => event.stopPropagation()} className="hover:text-[var(--user-primary)] hover:underline">{song.title || song.songName}</Link>
              </h3>
              <p className="text-sm text-[#a7a7a7] truncate line-clamp-2">
                {song.artistName || song.artist?.name || "Unknown Artist"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MusicDashboard() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)

  // Player state for quick play
  const [queue, setQueue] = useState<Track[]>([])
  const [autoPlay, setAutoPlay] = useState(false)
  const [playToken, setPlayToken] = useState(0)

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Song>>("/api/songs", { params: { page: 0, size: 12 } })
      .then((response) => {
        if (!cancelled) setSongs(response.content)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  function play(song: Song) {
    setQueue([{
      songId: song.id,
      src: song.fileUrl || "",
      title: song.title || song.songName || "Untitled",
      artist: song.artistName || song.artist?.name || "Unknown",
      cover: song.coverUrl || song.songCoverUrl || "/1.jpeg"
    }])
    setAutoPlay(true)
    setPlayToken((t) => t + 1)
  }

  const featured = songs.slice(0, 6)
  const newest = [...songs].sort((a, b) =>
    new Date(b.releaseDate || b.createdAt || b.songCreatedAt || 0).getTime() - new Date(a.releaseDate || a.createdAt || a.songCreatedAt || 0).getTime()
  ).slice(0, 6)

  return (
    <div className="min-h-screen min-w-0 pb-36 pt-[92px] text-white lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
        <header className="mb-9"><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--user-primary)]">Your collection</p><h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">Music library</h1><p className="mt-3 text-sm text-white/55">Featured picks and the latest tracks from the community.</p></header>

        <Section title="Trending Tracks" items={featured} link="/home/music/trending" loading={loading} onPlay={play} />
        <Section title="Newest Tracks" items={newest} link="/home/music/newest" loading={loading} onPlay={play} />
      </div>

      <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft="var(--sidebar-width)" />
    </div>
  )
}
