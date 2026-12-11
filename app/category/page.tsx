'use client'
import { useSearchParams } from "next/navigation"
import { Suspense, useState, useEffect, useMemo } from "react"
import Image from "next/image"
import { http } from "../axios/axios"
import Sidebar from "../Components/sidebar"
import Player from "../Components/player"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import { ListPlus } from "lucide-react"
import { toast } from "sonner"
import type { Genre, Playlist, Song, Track } from "../types"
import UserThemeProvider from "../Components/UserThemeProvider"

function CategoryContent() {
  const searchParams = useSearchParams()
  const idParam = searchParams.get("id")
  const [header, setHeader] = useState<Genre | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [queue, setQueue] = useState<Track[]>([])
  const [autoPlay, setAutoPlay] = useState(false)
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [selectingIndex, setSelectingIndex] = useState<number | null>(null)
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [playToken, setPlayToken] = useState(0)

  useEffect(() => {
    if (!idParam) return
    let cancelled = false
    const refresh = () => {
      http.get<Genre>(`/api/genres/${idParam}`)
        .then((res) => {
          if (cancelled) return
          setHeader(res ?? null)
        })
        .catch(() => {})
    }
    refresh()
    const unsubscribe = subscribeToAdminLiveUpdates("genres", refresh)
    return () => { cancelled = true; unsubscribe() }
  }, [idParam])

  useEffect(() => {
    if (!idParam) return
    let cancelled = false
    const refresh = () => {
      http.get<Song[]>(`/api/songs/genre/${idParam}`)
        .then((res) => {
          if (!cancelled) setSongs(Array.isArray(res) ? res : [])
        })
        .catch(() => {})
    }
    refresh()
    const unsubscribe = subscribeToAdminLiveUpdates("genres", refresh)
    return () => { cancelled = true; unsubscribe() }
  }, [idParam])

  useEffect(() => {
    let cancelled = false
    http.get<Playlist[]>('/api/playlists/me')
      .then((res) => {
        if (!cancelled) setPlaylists(Array.isArray(res) ? res : [])
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  function makeTrack(s: Song): Track {
    return {
      src: s?.fileUrl || "",
      title: s?.title || s?.songName || 'Untitled',
      artist: s?.artistName || s?.artist?.name || 'Unknown',
      cover: s?.coverUrl || s?.songCoverUrl || '/1.jpeg'
    }
  }

  const sortedSongs = useMemo(() => {
    const list = [...songs]
    const norm = (v?: string) => String(v || '').toLowerCase().trim()
    list.sort((a, b) => {
      const at = norm(a?.title || a?.songName)
      const bt = norm(b?.title || b?.songName)
      if (at < bt) return sortAsc ? -1 : 1
      if (at > bt) return sortAsc ? 1 : -1
      return 0
    })
    return list
  }, [songs, sortAsc])

  const totalPages = Math.max(1, Math.ceil(sortedSongs.length / pageSize))
  const currentPage = Math.min(page, totalPages)

  const displaySongs = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return sortedSongs.slice(start, start + pageSize)
  }, [sortedSongs, currentPage, pageSize])

  function play(song: Song) {
    const mapped = sortedSongs.map(makeTrack).filter((t) => t.src)
    if (!mapped.length) return
    const index = Math.max(0, sortedSongs.findIndex((s) => s === song))
    const q = [...mapped.slice(index), ...mapped.slice(0, index)]
    setQueue(q)
    setAutoPlay(true)
    setPlayToken((t) => t + 1)
  }

  function handleAdd(songId: string | number, playlistId: string | number) {
    http.get<{ song?: Song | null }[]>(`/api/playlist-songs/playlist/${playlistId}`)
      .then((list) => {
        const exists = Array.isArray(list) && list.some((s) => String(s?.song?.id) === String(songId))
        if (exists) {
          toast.error('Song already in playlist')
        } else {
          http.post(`/api/playlist-songs`, { songId, playlistId })
            .then(() => { toast.success('Added to playlist') })
            .catch(() => { toast.error('Failed to add to playlist') })
        }
      })
      .catch(() => { toast.error('Failed to check playlist') })
  }

  function fmtDuration(raw?: number | string) {
    if (raw == null) return "--:--"
    if (typeof raw === 'string') {
      const m = raw.match(/^\d{1,2}:\d{2}$/)
      if (m) return raw
      const n = Number(raw)
      if (!isNaN(n)) return toMMSS(n)
      return "--:--"
    }
    if (typeof raw === 'number') return toMMSS(raw)
    return "--:--"
  }

  function toMMSS(s: number) {
    if (!isFinite(s)) return "--:--"
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  function fmtDate(input?: string) {
    if (!input) return ""
    const d = new Date(input)
    if (isNaN(d.getTime())) return ""
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${dd}`
  }

  const headerName = header?.name || idParam || 'Genre'
  const genreCover = header?.imageUrl || '/1.jpeg'

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <div className="flex">
        <div className="w-[280px] flex-shrink-0 sticky top-0 h-screen"><Sidebar /></div>
        <div className="flex-1 px-6 py-6">
          <div className="mb-6">
            <div className="rounded-3xl overflow-hidden border border-white/10">
              <div className="relative h-60" style={{ background: "linear-gradient(90deg, var(--user-primary), color-mix(in srgb, var(--user-primary) 40%, var(--user-surface)))" }}>
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute left-5 bottom-5 flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden ring-2 ring-white/20">
                    <Image src={genreCover} alt={headerName} fill sizes="64px" className="object-cover" />
                  </div>
                  <div>
                    <div className="text-xl font-semibold">{headerName}</div>
                    <div className="text-white/70 text-xs">{displaySongs.length} songs</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10">
            <div className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_1fr_100px_120px] items-center px-4 py-3 bg-white/10 text-white/80 text-sm">
              <div>#</div>
              <button onClick={() => setSortAsc(!sortAsc)} className="text-left truncate hover:text-white/90">
                Title {sortAsc ? '▲' : '▼'}
              </button>
              <div className="hidden md:block">Artist</div>
              <div className="hidden md:block">Date</div>
              <div className="hidden md:block">Duration</div>
              <div className="hidden md:block">Action</div>
            </div>
            <ul className="divide-y divide-white/10">
              {displaySongs.map((t, i) => (
                <li key={`${t.id ?? i}`} className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_1fr_100px_120px] items-center gap-3 px-4 py-2 text-white/90 hover:bg-white/10 transition">
                <div className="text-white/60 text-sm">{(currentPage - 1) * pageSize + i + 1}</div>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 rounded-md overflow-hidden">
                    <Image src={t?.coverUrl || t?.songCoverUrl || "/1.jpeg"} alt={t?.songName || t?.title || "Untitled"} fill sizes="40px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => play(t)}
                      className="absolute bottom-1 right-1 rounded-full bg-white text-black p-1 shadow"
                      aria-label="Play"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8 5v14l11-7-11-7z" fill="currentColor"/></svg>
                    </button>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm truncate">{t?.title || t?.songName || "Untitled"}</div>
                    <div className="md:hidden text-white/60 text-xs truncate">{t?.artistName || t?.artist?.name || "Unknown"}</div>
                  </div>
                </div>
                <div className="hidden md:block text-white/70 text-sm truncate">{t?.artistName || t?.artist?.name || "Unknown"}</div>
                <div className="hidden md:block text-right text-white/70 text-sm truncate">{fmtDate(t?.createdAt || t?.songCreatedAt)}</div>
                <div className="hidden md:block text-right text-white/60 text-sm">{fmtDuration(t?.duration)}</div>
                <div className="hidden md:flex items-center justify-end gap-2 relative">
                  <button
                    type="button"
                    onClick={() => setSelectingIndex(selectingIndex === i ? null : i)}
                    className="rounded-3xl bg-black text-white px-3 py-1.5 text-sm shadow hover:bg-white/20 transition"
                    aria-label="Add to playlist"
                  >
                    <ListPlus width={16} height={16} />
                  </button>
                  {selectingIndex === i && (
                    <div className="absolute right-0 top-10 z-10 w-52 rounded-xl bg-[#1f1f1f] border border-white/10 shadow">
                      <div className="px-3 py-2 text-white/60 text-xs">Select playlist</div>
                      <ul className="max-h-56 overflow-auto">
                        {playlists.map((p, idx2) => (
                          <li key={p.id ?? idx2}>
                            <button
                              onClick={() => handleAdd(t.id ?? "", p.id ?? "")}
                              className="w-full text-left px-3 py-2 hover:bg-white/10 text-white/90"
                            >
                              {p.name || p.title || "Untitled"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </li>
              ))}
            </ul>
            <div className="flex items-center justify-between px-4 py-3 bg-white/5">
              <div className="flex items-center gap-3">
                <span className="text-white/60 text-sm">Page size</span>
                <select value={pageSize} onChange={(e) => { setPage(1); setPageSize(Number(e.target.value)) }} className="bg-transparent border border-white/20 rounded px-2 py-1 text-sm">
                  {[10, 20, 50].map((n) => (
                    <option key={n} value={n} className="bg-[#121212]">{n}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded bg-white/10 hover:bg-white/20">Prev</button>
                <span className="text-white/70 text-sm">{currentPage} / {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 rounded bg-white/10 hover:bg-white/20">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft={280} />
    </div>
  )
}

export default function CategoryPage() {
  return (
    <UserThemeProvider>
      <Suspense fallback={<div className="min-h-screen bg-[#121212] text-white p-8">Loading category...</div>}>
        <CategoryContent />
      </Suspense>
    </UserThemeProvider>
  )
}
