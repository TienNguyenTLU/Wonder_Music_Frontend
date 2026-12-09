"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useState } from "react"
import { ArrowRight, Headphones, Play, UploadCloud } from "lucide-react"
import HomeCategories from "./sections/HomeCategories"
import HomePlaylists from "./sections/HomePlaylists"
import HomeSongs from "./sections/HomeSongs"
import HomeArtists from "./sections/HomeArtists"
import HomeFeaturedPlaylists from "./sections/HomeFeaturedPlaylists"
import Player from "./player"
import type { Playlist, Song, Track } from "../types"

type HomepageProps = {
  playlists: Playlist[]
  playlistsLoading: boolean
  playlistsError: string
}

export default function Homepage({ playlists, playlistsLoading, playlistsError }: HomepageProps) {
  const [queue, setQueue] = useState<Track[]>([])
  const [playToken, setPlayToken] = useState(0)

  const playSongs = useCallback((songs: Song[], startIndex: number) => {
    const orderedSongs = [...songs.slice(startIndex), ...songs.slice(0, startIndex)]
    const tracks = orderedSongs
      .filter((song) => Boolean(song.fileUrl))
      .map((song) => ({
        src: song.fileUrl ?? "",
        title: song.title || song.songName || "Untitled",
        artist: song.artistName || song.artist?.name || "Unknown artist",
        cover: song.coverUrl || song.songCoverUrl || "/1.jpeg",
      }))

    if (tracks.length === 0) return
    setQueue(tracks)
    setPlayToken((current) => current + 1)
  }, [])

  return (
    <>
      <main className="min-w-0 px-4 pb-40 pt-[92px] sm:px-7 lg:ml-[var(--sidebar-width,272px)] lg:px-10 lg:pb-44 lg:pt-9">
        <div className="mx-auto max-w-[1500px]">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="text-sm font-medium text-[#f16b42]">Your listening room</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                Let the music find you.
              </h1>
            </div>
            <Link
              href="/home/upload"
              prefetch
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/[0.12] px-4 text-sm font-semibold text-white/75 transition hover:border-[#f16b42]/50 hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42]"
            >
              <UploadCloud size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Upload a track</span>
              <span className="sm:hidden">Upload</span>
            </Link>
          </header>

          <section className="relative isolate mb-12 min-h-[420px] overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#17120f] sm:min-h-[450px] lg:mb-16 lg:min-h-[470px]">
            <div className="absolute inset-0 -z-10">
              <Image
                src="/track1.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 75vw"
                className="object-cover object-[center_34%] opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b0908] via-[#0b0908]/90 via-45% to-[#0b0908]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0908]/85 via-transparent to-[#0b0908]/10" />
            </div>

            <div className="relative flex min-h-[420px] items-end px-6 py-8 sm:min-h-[450px] sm:px-10 sm:py-10 lg:min-h-[470px] lg:items-center lg:px-14">
              <div className="max-w-[620px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#f16b42]/35 bg-[#160e0b]/75 px-3 py-1.5 text-xs font-semibold text-[#ff815c] backdrop-blur">
                  <Headphones size={14} aria-hidden="true" />
                  A little discovery goes a long way
                </div>
                <h2 className="mt-5 max-w-[560px] text-[clamp(2.5rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-white">
                  Find your next <span className="text-[#f16b42]">repeat.</span>
                </h2>
                <p className="mt-5 max-w-[440px] text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
                  Fresh sounds, familiar favorites, and playlists that feel like yours. Start wherever the mood takes you.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/home/music/featured"
                    prefetch
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#f16b42] px-5 text-sm font-bold text-[#190d08] transition hover:bg-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    Explore featured music
                  </Link>
                  <Link
                    href="/home/artists"
                    prefetch
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/20 px-5 text-sm font-semibold text-white transition hover:border-[#f16b42]/50 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42]"
                  >
                    Meet the artists
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="absolute bottom-8 right-8 hidden items-end gap-1.5 opacity-75 lg:flex" aria-hidden="true">
                {[22, 38, 28, 54, 35, 68, 42, 84, 48, 62, 33, 72, 43, 58, 25, 45, 31].map((height, index) => (
                  <span
                    key={index}
                    className="w-1.5 rounded-full bg-[#f16b42]/90"
                    style={{ height }}
                  />
                ))}
              </div>
            </div>
          </section>

          <div className="space-y-12 sm:space-y-14 lg:space-y-16">
            <HomeCategories />
            <HomeSongs onPlay={playSongs} />
            <HomePlaylists
              playlists={playlists}
              loading={playlistsLoading}
              error={playlistsError}
            />
            <HomeFeaturedPlaylists />
            <HomeArtists />
          </div>
        </div>
      </main>
      <Player key={playToken} queue={queue} autoPlay={queue.length > 0} offsetLeft="var(--sidebar-width)" />
    </>
  )
}
