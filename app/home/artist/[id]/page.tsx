"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import { http } from "../../../axios/axios"
import Player from "../../../Components/player"
import { toast } from "sonner"
import { getErrorMessage } from "../../../lib/errors"
import type { Artist, Follow, PageResponse, Song, Track } from "../../../types"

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
    fetchFollowers()
    return () => { cancelled = true }
  }, [id, fetchFollowers])

  useEffect(() => {
    checkIfFollowing()
  }, [checkIfFollowing])

  function makeTrack(s: Song, artistName: string): Track {
    return {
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
                              <div className="font-medium truncate text-white/90">{song.songName || song.title}</div>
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

        <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft="var(--sidebar-width)" />
    </div>
  )
}
