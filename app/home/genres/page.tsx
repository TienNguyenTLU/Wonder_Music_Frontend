"use client"

import Image from "next/image"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Disc3, ListPlus, Music2, Play, Search } from "lucide-react"
import { toast } from "sonner"
import { http } from "../../axios/axios"
import Player from "../../Components/player"
import { genreGradient } from "../../lib/genreGradient.mjs"
import { subscribeToAdminLiveUpdates } from "../../lib/adminLiveUpdates"
import { getErrorMessage } from "../../lib/errors"
import type { Genre, PageResponse, Playlist, PlaylistSong, Song, Track } from "../../types"

export default function GenresPage() {
  const [genres, setGenres] = useState<Genre[]>([])
  const [selected, setSelected] = useState<Genre | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [songLoading, setSongLoading] = useState(false)
  const [error, setError] = useState("")
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [totalSongs, setTotalSongs] = useState(0)
  const [queue, setQueue] = useState<Track[]>([])
  const [playToken, setPlayToken] = useState(0)
  const [selectingSong, setSelectingSong] = useState<string | number | null>(null)

  const loadGenres = useCallback(() => {
    http.get<PageResponse<Genre>>("/api/genres", { params: { page: 0, size: 100 } })
      .then((response) => {
        setGenres(response.content)
        setError("")
        const requestedGenre = new URLSearchParams(window.location.search).get("genre")
        if (requestedGenre) {
          const requested = response.content.find((genre) => String(genre.id) === requestedGenre) ?? null
          if (requested) setSongLoading(true)
          setSelected(requested)
        }
      })
      .catch((err: unknown) => setError(getErrorMessage(err, "Genres could not be loaded.")))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadGenres()
    const unsubscribe = subscribeToAdminLiveUpdates("genres", loadGenres)
    http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } })
      .then((response) => setPlaylists(response.content)).catch(() => {})
    return unsubscribe
  }, [loadGenres])

  useEffect(() => {
    if (!selected?.id) return
    let cancelled = false
    http.get<PageResponse<Song>>(`/api/songs/genre/${selected.id}`, { params: { page, size: 20 } })
      .then((response) => {
        if (cancelled) return
        setSongs(response.content)
        setTotalPages(Math.max(response.totalPages || 1, 1))
        setTotalSongs(response.totalElements || 0)
      })
      .catch((err: unknown) => { if (!cancelled) toast.error(getErrorMessage(err, "Songs could not be loaded.")) })
      .finally(() => { if (!cancelled) setSongLoading(false) })
    return () => { cancelled = true }
  }, [selected, page])

  const filteredGenres = useMemo(() => genres.filter((genre) => genre.name.toLowerCase().includes(query.trim().toLowerCase())), [genres, query])
  const makeTrack = (song: Song): Track => ({ songId: song.id, src: song.fileUrl || "", title: song.title || song.songName || "Untitled", artist: song.artistName || song.artist?.name || "Unknown artist", cover: song.coverUrl || song.songCoverUrl || "/1.jpeg" })

  function playFrom(song: Song) {
    const tracks = songs.map(makeTrack).filter((track) => track.src)
    const index = songs.findIndex((item) => item === song)
    const playableIndex = Math.max(0, index)
    setQueue([...tracks.slice(playableIndex), ...tracks.slice(0, playableIndex)])
    setPlayToken((value) => value + 1)
  }

  async function addSong(song: Song, playlist: Playlist) {
    try {
      const existing = await http.get<PageResponse<PlaylistSong>>(`/api/playlist-songs/playlist/${playlist.id}`, { params: { page: 0, size: 100 } })
      if (existing.content.some((item) => String(item.song?.id) === String(song.id))) { toast.error("Song already in playlist"); return }
      await http.post("/api/playlist-songs", { songId: song.id, playlistId: playlist.id })
      toast.success("Added to playlist")
    } catch (err) { toast.error(getErrorMessage(err, "Could not add song to playlist.")) }
    finally { setSelectingSong(null) }
  }

  return (
    <main className="min-h-screen px-4 pb-40 pt-[92px] text-white sm:px-7 lg:ml-[var(--sidebar-width,272px)] lg:px-10 lg:pb-36 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1ed760]"><Disc3 size={15} /> Explore the sound</p>
            <h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">Genres</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">Find your next favorite sound, from familiar rhythms to something new.</p>
          </div>
          <label className="wm-search-field w-full sm:max-w-xs">
            <Search size={18} className="shrink-0 text-[var(--wm-brand)]" aria-hidden="true" />
            <input type="search" aria-label="Search genres" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search genres" className="text-sm" />
          </label>
        </header>

        {error && <p role="alert" className="mb-5 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-sm text-rose-200">{error}</p>}
        <section aria-label="Browse genres" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {loading ? Array.from({ length: 10 }).map((_, index) => <div key={index} className="aspect-[1.45] animate-pulse rounded-2xl bg-white/[0.06]" />) : filteredGenres.map((genre, index) => (
            <button key={genre.id ?? genre.name} type="button" onClick={() => { if (selected?.id !== genre.id || page !== 0) { setSelected(genre); setPage(0); setSongs([]); setSongLoading(true) } }} aria-pressed={selected?.id === genre.id} style={{ background: `${genreGradient(genre.name)}, linear-gradient(135deg,#252525,#151515)` }} className={`group relative isolate flex aspect-[1.45] items-end overflow-hidden rounded-2xl p-4 text-left transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1ed760] ${selected?.id === genre.id ? "ring-2 ring-[#1ed760] ring-offset-2 ring-offset-[#0b0b0b]" : ""}`}>
              <span aria-hidden="true" className="absolute -right-3 -top-4 -z-10 rotate-[20deg] text-white/15 transition group-hover:rotate-[12deg] group-hover:scale-110"><Music2 size={88 + (index % 3) * 10} strokeWidth={1.2} /></span>
              <span className="relative z-10 text-lg font-bold tracking-tight text-white drop-shadow sm:text-xl">{genre.name}</span>
            </button>
          ))}
        </section>

        {filteredGenres.length === 0 && !loading && <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/55">No genres match “{query}”.</p>}

        {selected && <section className="mt-12" aria-labelledby="genre-songs-heading">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div><p className="mb-1 text-xs font-medium uppercase tracking-[0.17em] text-white/40">Listening in</p><h2 id="genre-songs-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">{selected.name}</h2><p className="mt-1 text-sm text-white/50">{totalSongs} {totalSongs === 1 ? "track" : "tracks"}</p></div>
            {songs.length > 0 && <button type="button" onClick={() => playFrom(songs[0])} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1ed760] px-5 text-sm font-bold text-black transition hover:scale-[1.03]"><Play size={17} fill="currentColor" /> Play</button>}
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
            {songLoading ? <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-white/[0.05]" />)}</div> : songs.length ? <>
              <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/[0.07] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35 sm:grid-cols-[48px_1fr_1fr_auto] sm:px-5"><span>#</span><span>Track</span><span className="hidden sm:block">Artist</span><span className="pr-2">Action</span></div>
              {songs.map((song, index) => <div key={song.id ?? index} className="group grid grid-cols-[1fr_auto] items-center gap-3 border-b border-white/[0.05] px-4 py-2.5 last:border-0 hover:bg-white/[0.045] sm:grid-cols-[48px_1fr_1fr_auto] sm:px-5">
                <span className="hidden text-sm text-white/35 sm:block">{page * 20 + index + 1}</span>
                <button type="button" onClick={() => playFrom(song)} className="flex min-w-0 items-center gap-3 text-left"><span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white/10"><Image src={song.coverUrl || song.songCoverUrl || "/1.jpeg"} alt="" fill sizes="44px" className="object-cover" /><span className="absolute inset-0 grid place-items-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100"><Play size={16} fill="currentColor" /></span></span><span className="min-w-0"><span className="block truncate text-sm font-medium text-white">{song.title || song.songName || "Untitled"}</span><span className="block truncate text-xs text-white/45 sm:hidden">{song.artistName || song.artist?.name || "Unknown artist"}</span></span></button>
                <span className="hidden truncate text-sm text-white/50 sm:block">{song.artistName || song.artist?.name || "Unknown artist"}</span>
                <div className="relative"><button type="button" aria-label={`Add ${song.title || song.songName || "song"} to playlist`} onClick={() => setSelectingSong(selectingSong === song.id ? null : song.id ?? index)} className="grid h-9 w-9 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-[#1ed760]"><ListPlus size={18} /></button>{selectingSong === (song.id ?? index) && <div className="absolute right-0 top-10 z-20 max-h-56 w-52 overflow-auto rounded-xl border border-white/10 bg-[#1a1a1a] p-1 shadow-2xl">{playlists.length ? playlists.map((playlist, i) => <button key={playlist.id ?? i} onClick={() => void addSong(song, playlist)} className="block w-full truncate rounded-lg px-3 py-2 text-left text-sm text-white/75 hover:bg-white/10">{playlist.name || playlist.title || "Untitled playlist"}</button>) : <p className="p-3 text-xs text-white/45">Create a playlist first.</p>}</div>}</div>
              </div>)}
              <div className="flex items-center justify-between px-4 py-3 text-sm text-white/45 sm:px-5"><span>Page {page + 1} of {totalPages}</span><div className="flex gap-2"><button disabled={page === 0} onClick={() => { setSongLoading(true); setPage((value) => Math.max(0, value - 1)) }} className="rounded-full border border-white/10 px-4 py-2 hover:bg-white/10 disabled:opacity-35">Previous</button><button disabled={page + 1 >= totalPages} onClick={() => { setSongLoading(true); setPage((value) => Math.min(totalPages - 1, value + 1)) }} className="rounded-full border border-white/10 px-4 py-2 hover:bg-white/10 disabled:opacity-35">Next</button></div></div>
            </> : <div className="px-5 py-12 text-center"><Music2 className="mx-auto mb-3 text-white/25" size={28} /><p className="text-sm text-white/55">No tracks in this genre yet.</p></div>}
          </div>
        </section>}
      </div>
      <Player key={playToken} queue={queue} autoPlay={playToken > 0} offsetLeft="var(--sidebar-width)" />
    </main>
  )
}
