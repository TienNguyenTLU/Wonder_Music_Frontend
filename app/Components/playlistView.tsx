"use client"
import Image from "next/image"
import { Poppins } from "next/font/google"
import Player from "./player"
import Sidebar from "./sidebar"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { http } from "../axios/axios"
import { CalendarIcon, ClockIcon, ListPlusIcon, PlayIcon, Brain, AudioLines, X, Search } from "lucide-react"
import type { Playlist, PlaylistSong, Song, Track } from "../types"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"] })
const DEFAULT_REMOTE = "/1.jpeg"

export default function PlaylistView({ name }: { name?: string }) {
  const [playNow, setPlayNow] = useState(false)
  const [recommendTerm, setRecommendTerm] = useState<Song[]>([])
  const searchParams = useSearchParams()
  const currentPid = useMemo(() => searchParams.get("id") || name || "1", [searchParams, name])
  const [playerQueue, setPlayerQueue] = useState<Track[]>([])
  const [playToken, setPlayToken] = useState(0)
  const [playlistSongs, setPlaylistSongs] = useState<PlaylistSong[]>([])
  const [playlistDetail, setPlaylistDetail] = useState<Playlist | null>(null)
  const [searchText, setSearchText] = useState<string>("")
  const [recommendAll, setRecommendAll] = useState<Song[]>([])

  function startPlay(queue: Track[]) {
    setPlayerQueue(queue)
    setPlayToken((t) => t + 1)
    setPlayNow(true)
  }

  function playTrackFromPlaylist(track: Track) {
    setPlayerQueue([track])
    setPlayToken((t) => t + 1)
    setPlayNow(true)
  }

  const safeRemoteSrc = (s?: string | null, fallback: string = DEFAULT_REMOTE) => {
    const v = typeof s === "string" ? s.trim() : ""
    return v || fallback
  }

  const fmtDate = (d?: string) => {
    if (!d) return ""
    const dt = new Date(d)
    const dd = String(dt.getDate()).padStart(2, "0")
    const mm = String(dt.getMonth() + 1).padStart(2, "0")
    const yy = String(dt.getFullYear()).slice(-2)
    return `${dd}/${mm}/${yy}`
  }

  const getPlaylistSong = useCallback(async (playlistId: string) => {
    const list = await http.get<PlaylistSong[]>(`/api/playlists/${playlistId}/songs`)
      .catch(() => [] as PlaylistSong[])
    setPlaylistSongs(Array.isArray(list) ? list : [])
  }, [])

  const addSongtoPlaylist = async (track: Song) => {
    const songId = track?.id
    if (!songId) return
    const exists = playlistSongs.some((s) => String(s.songId) === String(songId))
    if (exists) {
      toast.error("Song already in playlist")
      return
    }
    try {
      await http.post(`/api/playlist-songs`, { playlistId: currentPid, songId })
      toast.success("Add song to playlist success")
      await getPlaylistSong(currentPid)
    } catch {
      toast.error("Add song to playlist failed")
    }
  }

  const handleSearch = (term: string) => {
    setSearchText(term)
    const q = term.trim().toLowerCase()
    if (!q) {
      setRecommendTerm(recommendAll.slice(0, 5))
      return
    }
    setRecommendTerm(
      recommendAll.filter((s) => (
        ((s.songName || s.title || "") + " " + (s.artistName || s.artist?.name || "")).toLowerCase().includes(q)
      ))
    )
  }

  const handleDelete = async (track: PlaylistSong) => {
    const playlistSongId = track?.id
    if (!playlistSongId) return
    try {
      await http.delete(`/api/playlist-songs/${playlistSongId}`)
      toast.success("Delete song from playlist success")
      await getPlaylistSong(currentPid)
    } catch {
      toast.error("Delete song from playlist failed")
    }
  }

  useEffect(() => {
    let cancelled = false
    http.get<Song[]>(`/api/songs`)
      .then((list) => {
        if (cancelled) return
        const safeList = Array.isArray(list) ? list : []
        setRecommendTerm(safeList.slice(0, 5))
        setRecommendAll(safeList)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    http.get<Playlist>(`/api/playlists/${currentPid}`)
      .then((detail) => { if (!cancelled) setPlaylistDetail(detail) })
      .catch(() => {})
    http.get<PlaylistSong[]>(`/api/playlists/${currentPid}/songs`)
      .then((list) => {
        if (!cancelled) setPlaylistSongs(Array.isArray(list) ? list : [])
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [currentPid])

  const toTrack = (s: PlaylistSong): Track => ({
    src: s?.fileUrl || "",
    title: s?.songName || "Untitled",
    artist: s?.artistName || "Unknown",
    cover: safeRemoteSrc(s?.songCoverUrl)
  })

  return (
    <main className={`${poppins.className} w-full min-h-screen pb-28 pl-[280px]`}>
      <div className="fixed top-0 left-0 h-full w-[280px]">
        <Sidebar />
      </div>
      <section className="relative w-full">
        <div className="relative w-full h-64 md:h-72 overflow-hidden">
          <Image src={safeRemoteSrc(playlistDetail?.wallpaperUrl || playlistDetail?.coverUrl)} alt="Playlist wallpaper" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-8 right-8 z-10 flex items-end gap-5">
            <div className="relative w-28 h-28 rounded-xl overflow-hidden ring-2 ring-white/10">
              <Image src={safeRemoteSrc(playlistDetail?.coverUrl)} alt={playlistDetail?.name || "Playlist name"} fill sizes="112px" className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-white text-4xl font-bold truncate">{playlistDetail?.name || "Playlist name"}</h1>
              <div className="mt-2 text-white/70 text-sm">{playlistSongs.length} tracks</div>
              <button
                onClick={() => startPlay(playlistSongs.map(toTrack))}
                className="rounded-full mt-3 bg-[#1DB954] text-white px-5 py-5 cursor-pointer"
                aria-label="Play playlist"
              >
                <PlayIcon width={16} height={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full px-8 py-8">
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 overflow-hidden">
          <div className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_1fr_100px_120px] px-4 py-3 text-white/70 text-xs">
            <div>#</div>
            <div className="flex items-center gap-2"><AudioLines width={16} height={16} /><span>Title</span></div>
            <div className="hidden md:flex items-center gap-2"><Brain width={16} height={16} /><span>Artist</span></div>
            <div className="hidden md:flex items-center gap-2 justify-end"><CalendarIcon width={16} height={16} /><span>Added</span></div>
            <div className="hidden md:flex items-center gap-2 justify-end"><ClockIcon width={16} height={16} /><span>Duration</span></div>
            <div className="hidden md:flex items-center gap-2 justify-end"><ListPlusIcon width={16} height={16} /><span>Action</span></div>
          </div>
          <ul>
            {playlistSongs.map((t, i) => (
              <li key={`${t.id ?? i}`} className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_1fr_100px_120px] items-center gap-3 px-4 py-2 text-white/90 hover:bg-white/10 transition">
                <div className="text-white/60 text-sm">{i + 1}</div>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 rounded-md overflow-hidden">
                    <Image src={safeRemoteSrc(t?.songCoverUrl)} alt={t?.songName || "Untitled"} fill sizes="40px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => playTrackFromPlaylist(toTrack(t))}
                      className="absolute bottom-1 right-1 rounded-full bg-white text-black p-1 shadow"
                      aria-label="Play"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8 5v14l11-7-11-7z" fill="currentColor"/></svg>
                    </button>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm truncate">{t?.songName || "Untitled"}</div>
                    <div className="md:hidden text-white/60 text-xs truncate">{t?.artistName || "Unknown"}</div>
                  </div>
                </div>
                <div className="hidden md:block text-white/70 text-sm truncate">{t?.artistName || "Unknown"}</div>
                <div className="hidden md:block text-right text-white/70 text-sm truncate">{fmtDate(t?.addedAt)}</div>
                <div className="hidden md:block text-right text-white/60 text-sm">{typeof t?.duration === 'number' ? `${Math.floor(t.duration/60)}:${Math.floor(t.duration%60).toString().padStart(2,'0')}` : "—"}</div>
                <div className="hidden md:flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
                    className="rounded-3xl bg-black text-white px-3 py-1.5 text-sm shadow hover:bg-red-600 transition"
                    aria-label="Remove from playlist"
                  >
                    <X width={16} height={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="w-full px-8 pb-24">
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-3">
            <Search width={20} height={20} />
            <input
              type="search"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search your music"
              className="w-full max-w-md rounded-2xl bg-[#414141] text-white pl-4 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#414141]"
            />
          </div>
          <div className="grid grid-cols-[1fr_auto] md:grid-cols-[2fr_100px_120px] px-4 py-3 text-white/70 text-xs">
            <div>Title</div>
            <div className="hidden md:block text-right">Release</div>
            <div className="hidden md:block text-right">Action</div>
          </div>
          <ul>
              {recommendTerm.map((t, i) => (
                <li key={`${t.id ?? i}`} className="grid grid-cols-[1fr_auto] md:grid-cols-[2fr_100px_120px] items-center gap-3 px-4 py-2 text-white/90 hover:bg-white/10 transition group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-md overflow-hidden">
                      <Image src={safeRemoteSrc(t?.coverUrl || t?.imageUrl || t?.thumbnailUrl)} alt={(t?.title || "Untitled")} fill sizes="48px" className="object-cover" />
                      <button
                        type="button"
                        onClick={() => startPlay([{ src: t?.fileUrl || "", title: t?.title || "Untitled", artist: t?.artistName || t?.artist?.name || "Unknown", cover: safeRemoteSrc(t?.coverUrl || t?.imageUrl || t?.thumbnailUrl) }])}
                        className="absolute bottom-1 right-1 rounded-full bg-white text-black p-1 shadow opacity-0 group-hover:opacity-100 transition"
                        aria-label="Play"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M8 5v14l11-7-11-7z" fill="currentColor"/></svg>
                      </button>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm truncate">{t?.title || "Untitled"}</div>
                      <div className="text-white/60 text-xs truncate">{t?.artistName || t?.artist?.name || "Unknown"}</div>
                    </div>
                  </div>
                  <div className="hidden md:block text-right text-white/70 text-xs truncate">{fmtDate(t?.createdAt || t?.songCreatedAt)}</div>
                  <div className="text-right flex items-center justify-end gap-2">
                    {playlistSongs.some((s) => String(s.songId) === String(t?.id)) ? (
                      <div className="inline-flex items-center justify-center rounded-3xl bg-green-500 text-white px-4 py-1.5 text-sm shadow">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 6l-11 11-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addSongtoPlaylist(t)}
                        className="inline-flex items-center justify-center rounded-3xl bg-white text-black px-4 py-1.5 text-sm shadow hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-black/20"
                        aria-label="Add to playlist"
                      ><ListPlusIcon width={16} height={16} /></button>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </section>
      <Player
        key={playNow ? `playing-${playToken}` : "idle"}
        queue={playerQueue.length ? playerQueue : playlistSongs.map(toTrack)}
        autoPlay={playNow}
        offsetLeft={280}
      />
    </main>
  )
}
