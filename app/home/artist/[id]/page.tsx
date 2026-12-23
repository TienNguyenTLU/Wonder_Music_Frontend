"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { albumApi, http, userApi } from "../../../axios/axios"
import Player from "../../../Components/player"
import ConfirmDialog from "../../../Components/ConfirmDialog"
import { toast } from "sonner"
import { getErrorMessage } from "../../../lib/errors"
import type { Album, Artist, Follow, PageResponse, Song, Track, UserProfile } from "../../../types"

function localToday() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}

export default function ArtistDetail() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const [artist, setArtist] = useState<Artist | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [queue, setQueue] = useState<Track[]>([])
  const [autoPlay, setAutoPlay] = useState(false)
  const [isAuthenticated] = useState(() =>
    typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"))
  )
  const [followerCount, setFollowerCount] = useState(0)
  const [isFollowing, setIsFollowing] = useState(false)
  const [playToken, setPlayToken] = useState(0)
  const [albums, setAlbums] = useState<Album[]>([])
  const [viewer, setViewer] = useState<UserProfile | null>(null)
  const [albumFormOpen, setAlbumFormOpen] = useState(false)
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null)
  const [albumSaving, setAlbumSaving] = useState(false)
  const [albumToDelete, setAlbumToDelete] = useState<Album | null>(null)
  const [albumToRelease, setAlbumToRelease] = useState<Album | null>(null)
  const [albumActionBusy, setAlbumActionBusy] = useState(false)
  const [albumTitle, setAlbumTitle] = useState("")
  const [albumDescription, setAlbumDescription] = useState("")
  const [albumCoverUrl, setAlbumCoverUrl] = useState("")
  const [albumReleaseDate, setAlbumReleaseDate] = useState(localToday())
  const [selectedSongIds, setSelectedSongIds] = useState<string[]>([])
  const isArtistOwner = Boolean(artist?.userId && viewer?.id && String(artist.userId) === String(viewer.id))

  const fetchFollowers = useCallback(() => {
    if (!id) return
    http.get<PageResponse<Follow>>(`/api/follows/artist/${id}`, { params: { page: 0, size: 1 } })
      .then((response) => {
        setFollowerCount(response.totalElements)
      })
      .catch(() => setFollowerCount(0))
  }, [id])

  const checkIfFollowing = useCallback(() => {
    if (!id || !isAuthenticated) return
    http.get<boolean>(`/api/follows/artist/${id}/me`)
      .then(setIsFollowing)
      .catch(() => setIsFollowing(false))
  }, [id, isAuthenticated])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    http.get<Artist>(`/api/artists/${id}`)
      .then((res) => { if (!cancelled) setArtist(res ?? null) })
      .catch(() => {})
    http.get<PageResponse<Song>>(`/api/songs/artist/${id}`, { params: { page: 0, size: 100 } })
      .then((response) => { if (!cancelled) setSongs(response.content) })
      .catch(() => {})
    albumApi.forArtist(id).then((response) => { if (!cancelled) setAlbums(response) }).catch(() => {})
    userApi.me().then((response) => { if (!cancelled) setViewer(response) }).catch(() => {})
    fetchFollowers()
    return () => { cancelled = true }
  }, [id, fetchFollowers])

  function openAlbumForm(album?: Album) {
    setEditingAlbum(album ?? null)
    setAlbumTitle(album?.title ?? "")
    setAlbumDescription(album?.description ?? "")
    setAlbumCoverUrl(album?.coverUrl ?? "")
    setAlbumReleaseDate(album?.releaseDate ?? localToday())
    setSelectedSongIds(album?.songIds.map(String) ?? [])
    setAlbumFormOpen(true)
  }

  async function saveAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!id || albumSaving) return
    setAlbumSaving(true)
    const payload = {
      title: albumTitle.trim(),
      description: albumDescription.trim(),
      coverUrl: albumCoverUrl.trim(),
      releaseDate: albumReleaseDate,
      songIds: selectedSongIds.map(Number),
    }
    try {
      const saved = editingAlbum?.id
        ? await albumApi.update(editingAlbum.id, payload)
        : await albumApi.create(id, payload)
      setAlbums((current) => editingAlbum ? current.map((album) => album.id === saved.id ? saved : album) : [saved, ...current])
      setAlbumFormOpen(false)
      toast.success(editingAlbum ? "Album draft updated" : "Album draft created")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not save album"))
    } finally {
      setAlbumSaving(false)
    }
  }

  async function releaseAlbum() {
    if (!albumToRelease || albumActionBusy) return
    setAlbumActionBusy(true)
    try {
      const released = await albumApi.release(albumToRelease.id, true)
      setAlbums((current) => current.map((album) => album.id === released.id ? released : album))
      setAlbumToRelease(null)
      toast.success("Album released publicly")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not release album"))
    } finally {
      setAlbumActionBusy(false)
    }
  }

  async function deleteAlbum() {
    if (!albumToDelete || albumActionBusy) return
    setAlbumActionBusy(true)
    try {
      await albumApi.delete(albumToDelete.id)
      setAlbums((current) => current.filter((album) => album.id !== albumToDelete.id))
      setAlbumToDelete(null)
      toast.success("Album draft deleted")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not delete album"))
    } finally {
      setAlbumActionBusy(false)
    }
  }

  async function makeAlbumPrivate(album: Album) {
    try {
      const updated = await albumApi.makePrivate(album.id)
      setAlbums((current) => current.map((item) => item.id === updated.id ? updated : item))
      toast.success("Album is now private")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not change album visibility"))
    }
  }

  useEffect(() => {
    checkIfFollowing()
  }, [checkIfFollowing])

  function makeTrack(s: Song, artistName: string): Track {
    return {
      songId: s.id,
      src: s.fileUrl || "",
      title: s.songName || s.title || "Untitled",
      artist: s.artistName || artistName || "Unknown",
      cover: s.songCoverUrl || s.coverUrl || "/1.jpeg"
    }
  }

  function play(index: number) {
    const mapped = songs.map((s) => makeTrack(s, artist?.name || "Unknown")).filter((t) => t.src)
    if (!mapped.length) return
    const q = [...mapped.slice(index), ...mapped.slice(0, index)]
    setQueue(q)
    setAutoPlay(true)
    setPlayToken((t) => t + 1)
  }

  function fmtDuration(s?: number) {
    if (!s) return "--:--"
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  async function handleFollow() {
    if (!isAuthenticated) {
      toast.error("Please login to follow")
      return
    }
    try {
      if (isFollowing) {
        await http.delete(`/api/follows/artist/${id}/me`)
        toast.success("Unfollowed artist successfully")
        setIsFollowing(false)
      } else {
        await http.post("/api/follows", { artistId: id })
        toast.success("Followed artist successfully")
        setIsFollowing(true)
      }
      fetchFollowers()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, isFollowing ? "Failed to unfollow artist" : "Failed to follow artist"))
    }
  }

  if (!artist) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 pt-[92px] text-white lg:ml-[var(--sidebar-width,272px)] lg:pt-0">
        <p className="text-white/60">Loading artist...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen min-w-0 pb-36 pt-[68px] text-white lg:ml-[var(--sidebar-width,272px)] lg:pt-0">
        <div className="flex min-h-[calc(100vh-68px)] flex-col lg:h-[calc(100vh-16px)] lg:flex-row">
          {/* Left Panel: Artist Info */}
          <div className="flex w-full flex-col items-center gap-5 border-b border-white/10 bg-gradient-to-b from-white/[0.035] to-transparent p-6 text-center sm:p-8 lg:sticky lg:top-0 lg:h-full lg:w-[360px] lg:shrink-0 lg:gap-6 lg:overflow-y-auto lg:border-b-0 lg:border-r">
              <div className="relative h-48 w-48 shrink-0 overflow-hidden rounded-full shadow-2xl ring-4 ring-white/10 sm:h-56 sm:w-56">
                  <Image
                      src={artist.avatarUrl || "/avatar-default.svg"}
                      alt={artist.name}
                      fill
                      sizes="256px"
                      className="object-cover"
                  />
              </div>
              <div>
                  <h1 className="text-4xl font-bold mb-2">{artist.name}</h1>
                  <p className="text-white/60 text-sm leading-relaxed max-w-md mx-auto">
                    {artist.bio || "No biography available for this artist."}
                </p>
                <button
                    onClick={handleFollow}
                    className={`mt-4 px-8 py-2 rounded-full font-bold hover:scale-105 transition transform ${
                        isFollowing
                        ? "bg-transparent border border-white text-white hover:bg-white/10"
                        : "bg-white text-black"
                    }`}
                >
                    {isFollowing ? "Followed" : "Follow"}
                </button>
            </div>
              <div className="mt-auto w-full">
                  <div className="grid grid-cols-2 gap-4 text-center bg-white/5 p-4 rounded-xl">
                      <div>
                          <div className="text-2xl font-bold">{songs.length}</div>
                          <div className="text-xs text-white/50 uppercase tracking-wider">Songs</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{followerCount}</div>
                        <div className="text-xs text-white/50 uppercase tracking-wider">Followers</div>
                    </div>
                  </div>
              </div>
          </div>

          {/* Right Panel: Songs List */}
          <div className="min-w-0 flex-1 overflow-y-auto px-4 py-7 sm:px-7 lg:p-10">
              <section className="mb-10">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--user-primary)]">Collections</p><h2 className="text-2xl font-bold">Albums</h2></div>
                  {isArtistOwner && <button type="button" onClick={() => openAlbumForm()} className="rounded-xl bg-[var(--user-primary,#f16b42)] px-4 py-2.5 text-sm font-semibold text-[#190d08] transition hover:brightness-110">Create album</button>}
                </div>
                {albums.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{albums.map((album) => <article key={album.id} className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.035]">
                  <div className="relative aspect-[1.7] overflow-hidden bg-gradient-to-br from-[#39231c] to-[#141516]">{album.coverUrl && <Image src={album.coverUrl} alt="" fill sizes="(max-width: 768px) 100vw, 360px" className="object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" /><span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80">{album.status === "DRAFT" ? "Draft" : album.isPublic ? "Public" : "Private"}</span></div>
                  <div className="p-4"><h3 className="truncate font-semibold text-white">{album.title}</h3><p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-white/50">{album.description || `${album.songIds.length} tracks`}</p><p className="mt-2 text-[11px] text-white/40">{album.songIds.length} {album.songIds.length === 1 ? "track" : "tracks"} · Release date {album.releaseDate || "—"}</p>
                    {isArtistOwner && <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3">{album.status === "DRAFT" ? <><button type="button" onClick={() => openAlbumForm(album)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/[0.06]">Edit draft</button><button type="button" onClick={() => setAlbumToRelease(album)} className="rounded-lg bg-[var(--user-primary,#f16b42)] px-3 py-2 text-xs font-semibold text-[#190d08] hover:brightness-110">Release</button><button type="button" onClick={() => setAlbumToDelete(album)} className="ml-auto rounded-lg px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-400/10">Delete</button></> : album.isPublic ? <button type="button" onClick={() => void makeAlbumPrivate(album)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/[0.06]">Make private</button> : <span className="text-xs text-white/40">Released albums can’t be edited or made public again.</span>}</div>}
                  </div>
                </article>)}</div> : <p className="rounded-2xl border border-dashed border-white/10 px-5 py-8 text-sm text-white/45">No released albums yet.</p>}
              </section>
              <h2 className="text-2xl font-bold mb-6">{`${artist.name}'s Tracks`}</h2>
              <div className="space-y-2">
                  {songs.map((song, i) => (
                      <div
                          key={song.id ?? i}
                          className="group flex items-center gap-4 p-3 rounded-xl hover:bg-white/10 transition cursor-pointer"
                          onClick={() => play(i)}
                      >
                          <div className="text-white/50 w-6 text-center">{i + 1}</div>
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                              <Image
                                  src={song.coverUrl || song.songCoverUrl || "/1.jpeg"}
                                  alt={song.songName || song.title || "Song"}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition">
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7-11-7z"/></svg>
                              </div>
                          </div>
                          <div className="flex-1 min-w-0">
                              <Link href={`/home/song/${song.id}`} onClick={(event) => event.stopPropagation()} className="block font-medium truncate text-white/90 hover:text-[var(--user-primary)] hover:underline">{song.songName || song.title}</Link>
                              <div className="text-xs text-white/50 truncate">{artist.name}</div>
                          </div>
                          <div className="text-sm text-white/50">{fmtDuration(song.duration as number | undefined)}</div>
                      </div>
                  ))}
                  {songs.length === 0 && (
                      <div className="text-white/50 italic">No songs found for this artist.</div>
                  )}
              </div>
          </div>
        </div>

        {albumFormOpen && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !albumSaving) setAlbumFormOpen(false) }}>
          <form role="dialog" aria-modal="true" aria-labelledby="album-form-title" onSubmit={saveAlbum} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151616] p-5 text-white shadow-2xl sm:p-6">
            <h2 id="album-form-title" className="text-xl font-semibold">{editingAlbum ? "Edit album draft" : "Create album draft"}</h2><p className="mt-1 text-sm text-white/50">Choose songs from this artist. The draft becomes locked after release.</p>
            <label className="mt-5 block text-sm font-medium">Album title<input required maxLength={150} value={albumTitle} onChange={(event) => setAlbumTitle(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-[var(--user-primary)]" /></label>
            <label className="mt-4 block text-sm font-medium">Description<textarea maxLength={2000} rows={3} value={albumDescription} onChange={(event) => setAlbumDescription(event.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm outline-none focus:border-[var(--user-primary)]" /></label>
            <label className="mt-4 block text-sm font-medium">Cover image URL <span className="font-normal text-white/40">(optional)</span><input type="url" maxLength={500} value={albumCoverUrl} onChange={(event) => setAlbumCoverUrl(event.target.value)} placeholder="https://…" className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-[var(--user-primary)]" /></label>
            <label className="mt-4 block text-sm font-medium">Release date<input required type="date" value={albumReleaseDate} onChange={(event) => setAlbumReleaseDate(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-[var(--user-primary)]" /></label>
            <fieldset className="mt-5"><legend className="text-sm font-medium">Songs <span className="font-normal text-white/40">({selectedSongIds.length} selected)</span></legend><div className="mt-2 max-h-48 space-y-1 overflow-y-auto rounded-xl border border-white/10 p-2">{songs.length ? songs.map((song, index) => { const songId = String(song.id ?? index); const selected = selectedSongIds.includes(songId); return <label key={songId} className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/[0.05]"><input type="checkbox" checked={selected} onChange={() => setSelectedSongIds((current) => selected ? current.filter((idValue) => idValue !== songId) : [...current, songId])} className="accent-[var(--user-primary)]" /><span className="min-w-0 flex-1 truncate">{song.title || song.songName || "Untitled"}</span><span className="truncate text-xs text-white/40">{song.artistName || artist.name}</span></label> }) : <p className="px-3 py-5 text-center text-xs text-white/40">Add songs to your artist profile before creating an album.</p>}</div></fieldset>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" disabled={albumSaving} onClick={() => setAlbumFormOpen(false)} className="min-h-10 rounded-xl px-4 text-sm text-white/65 hover:bg-white/[0.06]">Cancel</button><button type="submit" disabled={albumSaving} className="min-h-10 rounded-xl bg-[var(--user-primary,#f16b42)] px-4 text-sm font-semibold text-[#190d08] disabled:opacity-50">{albumSaving ? "Saving…" : editingAlbum ? "Save draft" : "Create draft"}</button></div>
          </form>
        </div>}
        {albumToRelease && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4"><section role="dialog" aria-modal="true" aria-labelledby="release-album-title" className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151616] p-6 text-white shadow-2xl"><h2 id="release-album-title" className="text-lg font-semibold">Release “{albumToRelease.title}”?</h2><p className="mt-2 text-sm leading-6 text-white/55">After release, this album can’t be edited or deleted. You can make it private later.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={albumActionBusy} onClick={() => setAlbumToRelease(null)} className="rounded-xl px-4 py-2 text-sm text-white/60 hover:bg-white/[0.06]">Cancel</button><button type="button" disabled={albumActionBusy} onClick={() => void releaseAlbum()} className="rounded-xl bg-[var(--user-primary,#f16b42)] px-4 py-2 text-sm font-semibold text-[#190d08] disabled:opacity-50">{albumActionBusy ? "Releasing…" : "Release album"}</button></div></section></div>}
        <ConfirmDialog open={albumToDelete !== null} title="Delete album draft?" description={`“${albumToDelete?.title || "This album"}” will be permanently deleted. Released albums cannot be deleted.`} busy={albumActionBusy} onCancel={() => setAlbumToDelete(null)} onConfirm={() => void deleteAlbum()} />
        <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft="var(--sidebar-width)" />
    </div>
  )
}
