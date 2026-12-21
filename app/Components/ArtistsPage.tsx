"use client"

import { useState, useEffect, useMemo } from "react"
import Image from "next/image"
import { http } from "../axios/axios"
import Link from "next/link"
import { Search } from "lucide-react"
import PaginationControls from "./PaginationControls"
import type { Artist, PageResponse } from "../types"

export default function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [sortAsc, setSortAsc] = useState(true)

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<Artist>>("/api/artists", { params: { page, size: 20 } })
      .then((response) => {
        if (cancelled) return
        setArtists(response.content)
        setTotalPages(response.totalPages)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [page])

  const filtered = useMemo(() => {
    let list = [...artists]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(a => (a.name || "").toLowerCase().includes(q))
    }
    list.sort((a, b) => {
      const na = (a.name || "").toLowerCase()
      const nb = (b.name || "").toLowerCase()
      if (na < nb) return sortAsc ? -1 : 1
      if (na > nb) return sortAsc ? 1 : -1
      return 0
    })
    return list
  }, [artists, search, sortAsc])

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 text-white sm:px-7 lg:px-10 lg:py-10">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--user-primary)]">Discover the people behind the sound</p><h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">Artists</h1></div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="wm-search-field w-64 max-w-full">
            <Search className="shrink-0 text-[var(--wm-brand)]" width={18} aria-hidden="true" />
            <input
              type="text"
              aria-label="Search artists"
              placeholder="Search artists..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0) }}
              className="text-sm"
            />
          </label>
          <button
            onClick={() => { setSortAsc(!sortAsc); setPage(0) }}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm transition"
          >
            Sort: {sortAsc ? "A-Z" : "Z-A"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {filtered.map((artist, i) => (
          <Link
            key={artist.id ?? i}
            href={`/home/artist/${artist.id}`}
            className="group flex flex-col items-center gap-4 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 transition duration-200 hover:-translate-y-1 hover:border-white/15 hover:bg-white/[0.055]"
          >
            <div className="relative h-36 w-36 overflow-hidden rounded-full ring-1 ring-white/10 shadow-xl group-hover:scale-[1.03] transition duration-300">
              <Image
                src={artist.avatarUrl || "/avatar-default.svg"}
                alt={artist.name}
                fill
                sizes="128px"
                className="object-cover"
              />
            </div>
            <div className="text-center">
              <div className="font-semibold text-lg truncate max-w-[180px]">{artist.name}</div>
              <div className="text-white/50 text-xs mt-1">Artist</div>
            </div>
          </Link>
        ))}
      </div>
      <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  )
}
