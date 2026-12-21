"use client"

import Image from "next/image"
import Link from "next/link"
import { memo } from "react"
import { ArrowRight } from "lucide-react"
import type { Playlist } from "../../types"

type HomePlaylistsProps = {
  playlists: Playlist[]
  loading: boolean
  error: string
}

function HomePlaylists({ playlists, loading, error }: HomePlaylistsProps) {

  return (
    <section aria-labelledby="home-playlists-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Your own collection</p>
          <h2 id="home-playlists-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Made by you</h2>
        </div>
        <Link
          href="/home/playlists"
          prefetch
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          Your library <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035]">
              <div className="aspect-[1.35] bg-white/[0.06] motion-safe:animate-pulse" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 rounded bg-white/[0.08] motion-safe:animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-white/[0.06] motion-safe:animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.025] px-5 py-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-white">Your next playlist starts here.</h3>
            <p className="mt-1 text-sm text-white/50">Collect tracks for the moments you want to keep.</p>
          </div>
          <Link
            href="/home/playlists"
            prefetch
            className="inline-flex min-h-10 items-center rounded-xl bg-[#f16b42] px-4 text-sm font-semibold text-[#190d08] transition hover:bg-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Open your library
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {playlists.slice(0, 4).map((playlist, index) => (
            <Link
              key={playlist.id ?? index}
              href={`/home/playlist?id=${encodeURIComponent(String(playlist.id ?? ""))}`}
              prefetch={false}
              className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.15] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42] motion-reduce:transform-none"
            >
              <div className="relative aspect-[1.35] overflow-hidden bg-[#17120f]">
                <Image
                  src={playlist.coverUrl || playlist.imageUrl || "/1.jpeg"}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <div className="p-3.5 sm:p-4">
                <h3 className="truncate text-sm font-semibold text-white">{playlist.name || playlist.title || "Untitled playlist"}</h3>
                <p className="mt-1 truncate text-xs text-white/45">{playlist.description || "A collection made for you"}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(HomePlaylists)
