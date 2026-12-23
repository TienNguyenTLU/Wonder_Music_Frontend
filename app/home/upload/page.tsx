"use client"
import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { Poppins } from "next/font/google"
import { http } from "../../axios/axios"
import Player from "../../Components/player"
import { toast } from "sonner"
import AddSongModal from "../../Components/AddSongModal"
import ConfirmDialog from "../../Components/ConfirmDialog"
import { jwtDecode } from "jwt-decode"
import { PlusIcon } from "lucide-react"
import { getErrorMessage } from "../../lib/errors"
import type { PageResponse, Song, Track } from "../../types"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"] })
const PAGE_SIZE = 10

function getUsername(): string {
  if (typeof window === "undefined") return ""
  const token = localStorage.getItem("accessToken")
  if (!token) return ""
  try {
    return jwtDecode<{ sub?: string }>(token).sub || ""
  } catch {
    return ""
  }
}

export default function UploadPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [playToken, setPlayToken] = useState(0)
  const [queue, setQueue] = useState<Track[]>([])
  const [openAdd, setOpenAdd] = useState(false)
  const [songToDelete, setSongToDelete] = useState<Song | null>(null)

  const safeSrc = (s?: string | null) => {
    const v = typeof s === "string" ? s.trim() : ""
    return v || "/1.jpeg"
  }

  // Shared fetch: no setState, so it is safe to call from an effect.
  const fetchSongs = useCallback(async (pageNumber: number): Promise<PageResponse<Song>> => {
    const username = getUsername()
    if (!username) throw new Error("You need to sign in again")
    return http.get<PageResponse<Song>>(`/api/songs/user/${encodeURIComponent(username)}`, {
      params: { page: pageNumber, size: PAGE_SIZE },
    })
  }, [])

  const loadSongs = useCallback(() => {
    setLoading(true)
    setReloadKey((key) => key + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchSongs(page)
      .then((response) => {
        if (cancelled) return
        setSongs(response.content)
        setTotalPages(Math.max(1, response.totalPages))
        setError("")
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err, "Failed to load your songs"))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [fetchSongs, page, reloadKey])

  function startPlay(list: Song[], startIndex = 0) {
    const mapped: Track[] = list.map((s) => ({
      songId: s?.id,
      src: s?.fileUrl || "",
      title: s?.title || s?.songName || "Untitled",
      artist: s?.artist?.name || "Unknown",
      cover: safeSrc(s?.coverUrl || s?.songCoverUrl)
    }))
    const q = [...mapped.slice(startIndex), ...mapped.slice(0, startIndex)]
    setQueue(q)
    setPlayToken((t) => t + 1)
  }

  async function deleteSong(s: Song) {
    const id = s?.id
    if (!id) return
    try {
      await http.delete(`/api/songs/${id}`)
      toast.success("Deleted")
      setSongToDelete(null)
      if (songs.length === 1 && page > 0) setPage((current) => current - 1)
      else loadSongs()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Delete failed"))
    }
  }

  return (
    <>
      <AddSongModal open={openAdd} onOpenChange={setOpenAdd} onCreated={loadSongs} />
    <main className={`${poppins.className} min-h-screen min-w-0 pb-36 pt-[68px] lg:ml-[var(--sidebar-width,272px)] lg:pt-0`}>
      <section className="relative w-full">
        <div className="flex items-center justify-between gap-4 px-4 pt-6 sm:px-7 lg:px-10 lg:pt-10">
          <div><h1 className="text-white text-3xl font-bold">Your Uploads</h1><p className="mt-1 text-sm text-white/55">Track review status and public visibility</p></div>
          <button onClick={() => setOpenAdd(true)} className="inline-flex items-center justify-center rounded-3xl bg-white text-black px-4 py-2 text-sm shadow hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-black/20"><PlusIcon className="w-5 h-5 mr-1" />Add music</button>
        </div>
      </section>
      <section className="w-full px-4 py-6 sm:px-7 lg:px-10">
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 overflow-hidden">
          <div className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_120px_120px_100px] px-4 py-3 text-white/70 text-xs">
            <div>#</div>
            <div>Title</div>
            <div className="hidden md:block">Artist</div>
            <div className="hidden md:block text-right">Duration</div>
            <div className="hidden md:block text-right">Action</div>
            <div className="hidden md:block text-right">Review</div>
          </div>
          {error && <div className="px-4 py-3 text-red-500 text-sm">{error}</div>}
          {loading ? (
            <div className="px-4 py-6 text-white/70 text-sm">Loading...</div>
          ) : (
            <ul>
              {songs.map((t, i) => (
                <li key={`${t.id ?? i}`} className="grid grid-cols-[40px_1fr] md:grid-cols-[60px_2fr_1fr_120px_120px_100px] items-center gap-3 px-4 py-2 text-white/90 hover:bg-white/10 transition">
                  <div className="text-white/60 text-sm">{page * PAGE_SIZE + i + 1}</div>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-10 h-10 rounded-md overflow-hidden">
                      <Image src={safeSrc(t?.coverUrl || t?.songCoverUrl)} alt={t?.title || t?.songName || "Untitled"} fill sizes="40px" className="object-cover" />
                      <button
                        type="button"
                        onClick={() => startPlay(songs, i)}
                        className="absolute bottom-1 right-1 rounded-full bg-white text-black p-1 shadow"
                        aria-label="Play"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8 5v14l11-7-11-7z" fill="currentColor"/></svg>
                      </button>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm truncate">{t?.title || t?.songName || "Untitled"}</div>
                      <div className="text-[11px] text-white/40">Release: {t.releaseDate || "—"}{t.createdAt ? ` · Uploaded: ${new Date(t.createdAt).toLocaleDateString()}` : ""}</div>
                      <div className="md:hidden text-[11px] text-white/65">{t.status === "ACTIVE" ? "Approved" : t.status === "DECLINED" ? "Declined" : "Pending review"} · {t.isPublic === false ? "Private" : "Public"}</div>
                      {t.moderationReason && <div className="text-xs text-rose-300">Reason: {t.moderationReason.replaceAll("_", " ").toLowerCase()}</div>}
                      {t.moderationNote && <div className="max-w-[360px] truncate text-xs text-rose-300" title={t.moderationNote}>Admin note: {t.moderationNote}</div>}
                      <div className="md:hidden text-white/60 text-xs truncate">{t?.artist?.name || "Unknown"}</div>
                    </div>
                  </div>
                  <div className="hidden md:block text-white/70 text-sm truncate">{t?.artist?.name || "Unknown"}</div>
                  <div className="hidden md:block text-right text-white/60 text-sm">{typeof t?.duration === "number" ? `${Math.floor(t.duration/60)}:${Math.floor(t.duration%60).toString().padStart(2,"0")}` : "—"}</div>
                  <div className="hidden md:flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSongToDelete(t)}
                      className="rounded-3xl bg-white text-black px-3 py-1.5 text-sm shadow hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-black/20"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="hidden md:flex justify-end"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${t.status === "ACTIVE" ? "bg-emerald-400/15 text-emerald-300" : t.status === "DECLINED" ? "bg-rose-400/15 text-rose-300" : "bg-amber-400/15 text-amber-200"}`}>{t.status === "ACTIVE" ? "Approved" : t.status === "DECLINED" ? "Declined" : "Pending review"}</span></div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-4 flex items-center justify-end gap-2 px-4">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => { setLoading(true); setPage((p) => Math.max(0, p - 1)) }}
            className="inline-flex items-center justify-center rounded-2xl bg-white text-black px-3 py-1.5 text-sm shadow disabled:opacity-50"
          >
            Prev
          </button>
          <div className="text-white/80 text-sm">Page {page + 1} / {totalPages}</div>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => { setLoading(true); setPage((p) => Math.min(totalPages - 1, p + 1)) }}
            className="inline-flex items-center justify-center rounded-2xl bg-white text-black px-3 py-1.5 text-sm shadow disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>

      <Player key={playToken} queue={queue} autoPlay={true} offsetLeft="var(--sidebar-width)" />
    </main>
    <ConfirmDialog
      open={songToDelete !== null}
      title="Delete uploaded song?"
      description={`“${songToDelete?.title || songToDelete?.songName || "This song"}” and its uploaded media will be deleted.`}
      onCancel={() => setSongToDelete(null)}
      onConfirm={() => songToDelete && void deleteSong(songToDelete)}
    />
    </>
  )
}
