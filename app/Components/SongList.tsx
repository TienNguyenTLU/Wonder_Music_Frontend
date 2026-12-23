"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { http, songApi } from "../axios/axios"
import { Search, Clock, ListPlus, Play, Flag, X } from "lucide-react"
import AddToPlaylistModal from "./AddToPlaylistModal"
import { toast } from "sonner"
import Player from "./player"
import PaginationControls from "./PaginationControls"
import type { PageResponse, Song, Track } from "../types"
import { getErrorMessage } from "../lib/errors"

type Props = {
  title: string
  endpoint?: string
  defaultSort?: SortType
  songs?: Song[]
}

type SortType = "newest" | "releaseNewest" | "releaseOldest" | "uploadNewest" | "uploadOldest" | "az" | "za"

type ReportReason = "COPYRIGHT" | "INAPPROPRIATE" | "SPAM" | "OTHER"

export default function SongList({ title, endpoint = "/api/songs", defaultSort = "newest", songs: initialSongs }: Props) {
  const [songs, setSongs] = useState<Song[]>(initialSongs ?? [])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [sortType, setSortType] = useState<SortType>(defaultSort === "newest" ? "releaseNewest" : defaultSort)
  const [queue, setQueue] = useState<Track[]>([])
  const [autoPlay, setAutoPlay] = useState(false)
  const [playToken, setPlayToken] = useState(0)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null)
  const [reportTarget, setReportTarget] = useState<Song | null>(null)
  const [reportReason, setReportReason] = useState<ReportReason>("OTHER")
  const [reportDescription, setReportDescription] = useState("")
  const [submittingReport, setSubmittingReport] = useState(false)

  useEffect(() => {
    if (initialSongs) return
    let cancelled = false
    http.get<PageResponse<Song>>(endpoint, { params: { page, size: 20 } })
      .then((response) => {
        if (!cancelled) {
          setSongs(response.content)
          setTotalPages(response.totalPages)
        }
      })
      .catch(() => { if (!cancelled) toast.error("Failed to load songs") })
    return () => { cancelled = true }
  }, [endpoint, initialSongs, page])

  const filtered = useMemo(() => {
    let list = [...songs]
    if (search) {
      const query = search.toLowerCase()
      list = list.filter((song) =>
        (song.title || song.songName || "").toLowerCase().includes(query)
        || (song.artistName || song.artist?.name || "").toLowerCase().includes(query))
    }
    list.sort((a, b) => {
      if (sortType === "releaseNewest" || sortType === "releaseOldest" || sortType === "uploadNewest" || sortType === "uploadOldest") {
        const dateValue = (song: Song) => sortType.startsWith("release")
          ? (song.releaseDate || song.createdAt || song.songCreatedAt || 0)
          : (song.createdAt || song.songCreatedAt || 0)
        const difference = new Date(dateValue(b)).getTime() - new Date(dateValue(a)).getTime()
        return sortType.endsWith("Oldest") ? -difference : difference
      }
      const titleA = (a.title || a.songName || "").toLowerCase()
      const titleB = (b.title || b.songName || "").toLowerCase()
      return sortType === "az" ? titleA.localeCompare(titleB) : titleB.localeCompare(titleA)
    })
    return list
  }, [songs, search, sortType])

  function play(song: Song) {
    setQueue([{
      songId: song.id,
      src: song.fileUrl || "",
      title: song.title || song.songName || "Untitled",
      artist: song.artistName || song.artist?.name || "Unknown",
      cover: song.coverUrl || song.songCoverUrl || "/1.jpeg",
    }])
    setAutoPlay(true)
    setPlayToken((current) => current + 1)
  }

  function openAddToPlaylist(event: React.MouseEvent, songId: string) {
    event.stopPropagation()
    setSelectedSongId(songId)
    setAddModalOpen(true)
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reportTarget?.id || submittingReport) return
    setSubmittingReport(true)
    try {
      await songApi.report(reportTarget.id, { reason: reportReason, description: reportDescription })
      toast.success("Report submitted for review")
      setReportTarget(null)
      setReportDescription("")
      setReportReason("OTHER")
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not submit report"))
    } finally {
      setSubmittingReport(false)
    }
  }

  function fmtDate(date?: string) {
    if (!date) return "-"
    const value = /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date
    return new Date(value).toLocaleDateString()
  }

  return (
    <div className="min-h-screen w-full">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-[92px] sm:px-7 lg:px-10 lg:pt-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--user-primary)]">Wonder Music library</p><h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">{title}</h1></div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="wm-search-field w-64 max-w-full">
              <span className="sr-only">Search songs</span>
              <Search className="shrink-0 text-[var(--wm-brand)]" width={18} aria-hidden="true" />
              <input type="search" placeholder="Search songs..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} className="text-sm" />
            </label>
            <select aria-label="Sort songs" value={sortType} onChange={(event) => { setSortType(event.target.value as SortType); setPage(0) }} className="cursor-pointer rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm focus:outline-none">
              <option value="releaseNewest" className="bg-[#222]">Release date: newest</option>
              <option value="releaseOldest" className="bg-[#222]">Release date: oldest</option>
              <option value="uploadNewest" className="bg-[#222]">Upload date: newest</option>
              <option value="uploadOldest" className="bg-[#222]">Upload date: oldest</option>
              <option value="az" className="bg-[#222]">A-Z</option>
              <option value="za" className="bg-[#222]">Z-A</option>
            </select>
          </div>
          {!initialSongs && <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />}
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="mb-2 grid grid-cols-[40px_2fr_1fr_120px_60px_60px] gap-4 border-b border-white/10 px-4 py-2 text-sm text-white/50">
              <div>#</div><div>Title</div><div>Artist</div><div className="flex items-center gap-1"><Clock width={14} />Release date</div><div className="text-center">Add</div><div className="text-center">Report</div>
            </div>
            <div className="space-y-1">
              {filtered.map((song, index) => (
                <div key={song.id ?? index} className="group grid cursor-pointer grid-cols-[40px_2fr_1fr_120px_60px_60px] items-center gap-4 rounded-lg px-4 py-2 transition hover:bg-white/10" onClick={() => play(song)}>
                  <div className="text-white/50 group-hover:text-white">{index + 1}</div>
                  <div className="flex min-w-0 items-center gap-3 overflow-hidden">
                    <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded bg-white/5">
                      <Image src={song.coverUrl || song.songCoverUrl || "/1.jpeg"} alt={song.title || "Song"} fill sizes="40px" className="object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100"><Play fill="white" width={14} height={14} /></div>
                    </div>
                    <Link href={`/home/song/${song.id}`} onClick={(event) => event.stopPropagation()} className="truncate font-medium text-white/90 hover:text-[var(--user-primary)] hover:underline">{song.title || song.songName}</Link>
                  </div>
                  <div className="truncate text-sm text-white/70">{song.artistName || song.artist?.name || "Unknown"}</div>
                  <div className="truncate text-sm text-white/50">{fmtDate(song.releaseDate || song.createdAt || song.songCreatedAt)}</div>
                  <div className="flex justify-center">
                    <button type="button" onClick={(event) => openAddToPlaylist(event, String(song.id ?? ""))} className="rounded-full p-2 text-white/50 transition hover:bg-white/20 hover:text-white" title="Add to playlist" aria-label="Add to playlist"><ListPlus width={18} /></button>
                  </div>
                  <div className="flex justify-center">
                    <button type="button" onClick={(event) => { event.stopPropagation(); setReportTarget(song) }} className="rounded-full p-2 text-white/45 transition hover:bg-rose-500/15 hover:text-rose-300" title="Report this public song" aria-label={`Report ${song.title || song.songName || "song"}`}><Flag width={16} /></button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <div className="py-10 text-center text-white/50">No songs found</div>}
            </div>
          </div>
        </div>
      </div>

      <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft="var(--sidebar-width)" />
      <AddToPlaylistModal open={addModalOpen} onOpenChange={setAddModalOpen} songId={selectedSongId} />

      {reportTarget && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !submittingReport) setReportTarget(null) }}>
        <form role="dialog" aria-modal="true" aria-labelledby="song-report-title" onSubmit={submitReport} className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-5 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-4"><div><h2 id="song-report-title" className="text-lg font-semibold">Report public song</h2><p className="mt-1 text-sm text-white/60">{reportTarget.title || reportTarget.songName}</p></div><button type="button" disabled={submittingReport} onClick={() => setReportTarget(null)} aria-label="Close report dialog" className="rounded-lg p-2 text-white/60 hover:bg-white/10"><X size={18} /></button></div>
          <label className="mt-5 block text-sm font-medium">Reason<select value={reportReason} onChange={(event) => setReportReason(event.target.value as ReportReason)} className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-zinc-800 px-3 text-sm text-white"><option value="COPYRIGHT">Copyright concern</option><option value="INAPPROPRIATE">Inappropriate content</option><option value="SPAM">Spam or misleading</option><option value="OTHER">Other</option></select></label>
          <label className="mt-4 block text-sm font-medium">Details <span className="font-normal text-white/50">(optional)</span><textarea maxLength={2000} rows={4} value={reportDescription} onChange={(event) => setReportDescription(event.target.value)} className="mt-1.5 w-full resize-y rounded-lg border border-white/15 bg-zinc-800 px-3 py-2 text-sm text-white placeholder:text-white/35" placeholder="Share context that can help our review." /></label>
          <div className="mt-5 flex justify-end gap-2"><button type="button" disabled={submittingReport} onClick={() => setReportTarget(null)} className="rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10 disabled:opacity-50">Cancel</button><button type="submit" disabled={submittingReport} className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400 disabled:opacity-50">{submittingReport ? "Sending…" : "Submit report"}</button></div>
        </form>
      </div>}
    </div>
  )
}
