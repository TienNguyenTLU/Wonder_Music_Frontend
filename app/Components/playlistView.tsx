"use client"
import Image from "next/image"
import { Poppins } from "next/font/google"
import Player from "./player"
import ConfirmDialog from "./ConfirmDialog"
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { http, playlistApi } from "../axios/axios"
import StarRating from "./StarRating"
import { CalendarIcon, ClockIcon, ListPlusIcon, PlayIcon, Brain, AudioLines, X, Search, Pencil, Trash2 } from "lucide-react"
import type { PageResponse, Playlist, PlaylistSong, Song, SongRating, Track } from "../types"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"] })
const DEFAULT_REMOTE = "/1.jpeg"

export default function PlaylistView({ name }: { name?: string }) {
  const [playNow, setPlayNow] = useState(false)
  const [recommendTerm, setRecommendTerm] = useState<Song[]>([])
  const searchParams = useSearchParams()
  const router = useRouter()
  const currentPid = useMemo(() => searchParams.get("id") || name || "", [searchParams, name])
  const [playerQueue, setPlayerQueue] = useState<Track[]>([])
  const [playToken, setPlayToken] = useState(0)
  const [playlistSongs, setPlaylistSongs] = useState<PlaylistSong[]>([])
  const [playlistDetail, setPlaylistDetail] = useState<Playlist | null>(null)
  const [playlistRating, setPlaylistRating] = useState<SongRating | null>(null)
  const [editingPlaylist, setEditingPlaylist] = useState(false)
  const [deletingPlaylist, setDeletingPlaylist] = useState(false)
  const [savingPlaylist, setSavingPlaylist] = useState(false)
  const [deletingBusy, setDeletingBusy] = useState(false)
  const [removeTrack, setRemoveTrack] = useState<PlaylistSong | null>(null)
  const [manageablePlaylistId, setManageablePlaylistId] = useState<string | null>(null)
  const [searchText, setSearchText] = useState<string>("")
  const [recommendAll, setRecommendAll] = useState<Song[]>([])
  const canManagePlaylist = manageablePlaylistId === currentPid

  async function savePlaylist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!playlistDetail?.id || savingPlaylist) return
    const form = new FormData(event.currentTarget)
    setSavingPlaylist(true)
    try {
      const updated = await playlistApi.update(playlistDetail.id, {
        name: String(form.get("name") || "").trim(),
        description: String(form.get("description") || "").trim(),
        isPublic: form.get("isPublic") === "on",
      })
      setPlaylistDetail(updated)
      setEditingPlaylist(false)
      toast.success("Playlist updated")
    } catch {
      toast.error("Could not update playlist")
    } finally {
      setSavingPlaylist(false)
    }
  }

  async function deletePlaylist() {
    if (!playlistDetail?.id || deletingBusy) return
    setDeletingBusy(true)
    try {
      await playlistApi.delete(playlistDetail.id)
      toast.success("Playlist deleted")
      router.replace("/home/playlists")
    } catch {
      toast.error("Could not delete playlist")
    } finally {
      setDeletingBusy(false)
    }
  }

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
    const response = await http.get<PageResponse<PlaylistSong>>(`/api/playlists/${playlistId}/songs`, {
      params: { page: 0, size: 100 },
    })
    setPlaylistSongs(response.content)
  }, [])

  const addSongtoPlaylist = async (track: Song) => {
    if (!canManagePlaylist) return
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
    if (!canManagePlaylist) return
    const playlistSongId = track?.id
    if (!playlistSongId) return
    try {
      await http.delete(`/api/playlist-songs/${playlistSongId}`)
      toast.success("Delete song from playlist success")
      setRemoveTrack(null)
      await getPlaylistSong(currentPid)
    } catch {
      toast.error("Delete song from playlist failed")
    }
  }

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Song>>(`/api/songs`, { params: { page: 0, size: 20 } })
      .then((response) => {
        if (cancelled) return
        const safeList = response.content
        setRecommendTerm(safeList.slice(0, 5))
        setRecommendAll(safeList)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!currentPid) {
      router.replace("/home/playlists")
      return
    }
    let cancelled = false
    http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } })
      .then((response) => {
        if (cancelled) return
        const ownsPlaylist = response.content.some((playlist) => String(playlist.id) === currentPid)
        setManageablePlaylistId(ownsPlaylist ? currentPid : null)
      })
      .catch(() => { if (!cancelled) setManageablePlaylistId(null) })
    http.get<Playlist>(`/api/playlists/${currentPid}`)
      .then((detail) => { if (!cancelled) setPlaylistDetail(detail) })
      .catch(() => {})
    playlistApi.rating(currentPid)
      .then((rating) => { if (!cancelled) setPlaylistRating(rating) })
      .catch(() => { if (!cancelled) setPlaylistRating(null) })
    http.get<PageResponse<PlaylistSong>>(`/api/playlists/${currentPid}/songs`, { params: { page: 0, size: 100 } })
      .then((response) => {
        if (!cancelled) setPlaylistSongs(response.content)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [currentPid, router])

  const toTrack = (s: PlaylistSong): Track => ({
    songId: s?.songId ?? s?.song?.id,
    src: s?.fileUrl || "",
    title: s?.songName || "Untitled",
    artist: s?.artistName || "Unknown",
    cover: safeRemoteSrc(s?.songCoverUrl)
  })

  return (
    <main className={`${poppins.className} min-h-screen min-w-0 pb-36 pt-[92px] lg:ml-[var(--sidebar-width,272px)] lg:pt-10`}>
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
              {playlistDetail?.isPublic && playlistRating && <div className="mt-2"><StarRating averageRating={playlistRating.averageRating} ratingCount={playlistRating.ratingCount} userRating={playlistRating.userRating} onRate={(rating) => playlistApi.rate(playlistDetail.id!, rating)} /></div>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => startPlay(playlistSongs.map(toTrack))}
                  className="grid h-11 w-11 place-items-center rounded-full bg-[#1DB954] text-white transition hover:bg-[#24cf5f]"
                  aria-label="Play playlist"
                >
                  <PlayIcon width={16} height={16} />
                </button>
                {canManagePlaylist && <>
                  <button type="button" onClick={() => setEditingPlaylist(true)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-black/35 px-4 text-sm font-medium text-white transition hover:bg-white/15" aria-label="Edit playlist">
                    <Pencil size={15} aria-hidden="true" /> Edit playlist
                  </button>
                  <button type="button" onClick={() => setDeletingPlaylist(true)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-300/30 bg-black/35 px-4 text-sm font-medium text-rose-100 transition hover:border-rose-300/60 hover:bg-rose-400/15" aria-label="Delete playlist">
                    <Trash2 size={15} aria-hidden="true" /> Delete playlist
                  </button>
                </>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full px-8 py-8">
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 overflow-hidden">
          <div className={`grid grid-cols-[40px_1fr] px-4 py-3 text-xs text-white/70 ${canManagePlaylist ? "md:grid-cols-[60px_2fr_1fr_1fr_100px_120px]" : "md:grid-cols-[60px_2fr_1fr_1fr_100px]"}`}>
            <div>#</div>
            <div className="flex items-center gap-2"><AudioLines width={16} height={16} /><span>Title</span></div>
            <div className="hidden md:flex items-center gap-2"><Brain width={16} height={16} /><span>Artist</span></div>
            <div className="hidden md:flex items-center gap-2 justify-end"><CalendarIcon width={16} height={16} /><span>Added</span></div>
            <div className="hidden md:flex items-center gap-2 justify-end"><ClockIcon width={16} height={16} /><span>Duration</span></div>
            {canManagePlaylist && <div className="hidden items-center justify-end gap-2 md:flex"><ListPlusIcon width={16} height={16} /><span>Action</span></div>}
          </div>
          <ul>
            {playlistSongs.map((t, i) => (
              <li key={`${t.id ?? i}`} className={`grid grid-cols-[40px_1fr] items-center gap-3 px-4 py-2 text-white/90 transition hover:bg-white/[0.04] ${canManagePlaylist ? "md:grid-cols-[60px_2fr_1fr_1fr_100px_120px]" : "md:grid-cols-[60px_2fr_1fr_1fr_100px]"}`}>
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
                {canManagePlaylist && <div className="hidden items-center justify-end gap-2 md:flex">
                  <button
                    type="button"
                    onClick={() => setRemoveTrack(t)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-white/50 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--wm-brand)]"
                    aria-label="Remove from playlist"
                  >
                    <X width={16} height={16} />
                  </button>
                </div>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {canManagePlaylist && <section className="w-full px-8 pb-24">
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 overflow-hidden">
          <label className="wm-search-field m-3 w-full max-w-md">
            <Search width={18} height={18} className="shrink-0 text-[var(--wm-brand)]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search music to add to this playlist"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search your music"
              className="text-sm"
            />
          </label>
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
                        onClick={() => startPlay([{ songId: t?.id, src: t?.fileUrl || "", title: t?.title || "Untitled", artist: t?.artistName || t?.artist?.name || "Unknown", cover: safeRemoteSrc(t?.coverUrl || t?.imageUrl || t?.thumbnailUrl) }])}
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
      </section>}
      <ConfirmDialog
        open={removeTrack !== null}
        title="Remove song from playlist?"
        description={`“${removeTrack?.songName || "This song"}” will be removed from this playlist.`}
        confirmLabel="Remove song"
        onCancel={() => setRemoveTrack(null)}
        onConfirm={() => removeTrack && void handleDelete(removeTrack)}
      />
      {editingPlaylist && playlistDetail && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingPlaylist) setEditingPlaylist(false) }}>
        <form role="dialog" aria-modal="true" aria-labelledby="edit-playlist-title" onSubmit={savePlaylist} className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151616] p-5 text-white shadow-2xl sm:p-6">
          <h2 id="edit-playlist-title" className="text-xl font-semibold">Edit playlist</h2>
          <p className="mt-1 text-sm text-white/50">Update the name, description, and visibility.</p>
          <label className="mt-5 block text-sm font-medium">Name<input name="name" required minLength={4} maxLength={150} defaultValue={playlistDetail.name || playlistDetail.title || ""} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-[#f16b42]" /></label>
          <label className="mt-4 block text-sm font-medium">Description<textarea name="description" maxLength={500} rows={4} defaultValue={playlistDetail.description || ""} className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm outline-none focus:border-[#f16b42]" /></label>
          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-3 text-sm"><input type="checkbox" name="isPublic" defaultChecked={playlistDetail.isPublic ?? true} className="accent-[#f16b42]" /><span><span className="block font-semibold">Public playlist</span><span className="mt-0.5 block text-xs text-white/45">Public playlists appear in the community.</span></span></label>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" disabled={savingPlaylist} onClick={() => setEditingPlaylist(false)} className="min-h-10 rounded-xl px-4 text-sm text-white/65 hover:bg-white/[0.06]">Cancel</button><button type="submit" disabled={savingPlaylist} className="min-h-10 rounded-xl bg-[#f16b42] px-4 text-sm font-semibold text-white disabled:opacity-50">{savingPlaylist ? "Saving…" : "Save changes"}</button></div>
        </form>
      </div>}
      <ConfirmDialog open={deletingPlaylist} title="Delete playlist?" description={`“${playlistDetail?.name || playlistDetail?.title || "This playlist"}” and its song ordering will be removed. This cannot be undone.`} busy={deletingBusy} onCancel={() => setDeletingPlaylist(false)} onConfirm={() => void deletePlaylist()} />
      <Player
        key={playNow ? `playing-${playToken}` : "idle"}
        queue={playerQueue.length ? playerQueue : playlistSongs.map(toTrack)}
        autoPlay={playNow}
        offsetLeft="var(--sidebar-width)"
      />
    </main>
  )
}
