"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import { http } from "../../../axios/axios"
import Sidebar from "../../../Components/sidebar"
import Player from "../../../Components/player"
import Protector from "../../../Components/Protector"
import { toast } from "sonner"
import { jwtDecode } from "jwt-decode"
import { getErrorMessage } from "../../../lib/errors"
import type { Artist, Follow, Song, Track } from "../../../types"

export default function ArtistDetail() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const [artist, setArtist] = useState<Artist | null>(null)
  const [songs, setSongs] = useState<Song[]>([])
  const [queue, setQueue] = useState<Track[]>([])
  const [autoPlay, setAutoPlay] = useState(false)
  const [userId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null
    const token = localStorage.getItem("accessToken")
    if (!token) return null
    try {
      const decoded = jwtDecode<{ jti?: string; sub?: string }>(token)
      return decoded.jti || decoded.sub || null
    } catch {
      return null
    }
  })
  const [followerCount, setFollowerCount] = useState(0)
  const [isFollowing, setIsFollowing] = useState(false)
  const [playToken, setPlayToken] = useState(0)

  const fetchFollowers = useCallback(() => {
    if (!id) return
    http.get<Follow[]>(`/api/follows/artist/${id}`)
      .then((list) => {
        setFollowerCount(Array.isArray(list) ? list.length : 0)
      })
      .catch(() => setFollowerCount(0))
  }, [id])

  const checkIfFollowing = useCallback(() => {
    if (!id || !userId) return
    http.get<Follow[]>(`/api/follows/artist/${id}`)
      .then((list) => {
        const safe = Array.isArray(list) ? list : []
        setIsFollowing(safe.some((f) => String(f.user?.id) === String(userId)))
      })
      .catch(() => setIsFollowing(false))
  }, [id, userId])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    http.get<Artist>(`/api/artists/${id}`)
      .then((res) => { if (!cancelled) setArtist(res ?? null) })
      .catch(() => {})
    http.get<Song[]>(`/api/songs/artist/${id}`)
      .then((res) => { if (!cancelled) setSongs(Array.isArray(res) ? res : []) })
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
    if (!userId) {
      toast.error("Please login to follow")
      return
    }
    try {
      if (isFollowing) {
        // Backend deletes by follow id, so look it up first.
        const follows = await http.get<Follow[]>(`/api/follows/artist/${id}`)
        const mine = (Array.isArray(follows) ? follows : []).find(
          (f) => String(f.user?.id) === String(userId)
        )
        if (!mine?.id) {
          toast.error("Could not find your follow record")
          return
        }
        await http.delete(`/api/follows/${mine.id}`)
        toast.success("Unfollowed artist successfully")
        setIsFollowing(false)
      } else {
        await http.post("/api/follows", { userId, artistId: id })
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
      <Protector>
        <div className="w-full min-h-screen bg-[#121212] text-white pl-[280px] flex items-center justify-center">
          <p className="text-white/60">Loading artist...</p>
        </div>
      </Protector>
    )
  }

  return (
    <Protector>
      <div className="w-full min-h-screen bg-[#121212] text-white pl-[280px] pb-28">
        <div className="fixed top-0 left-0 h-full w-[280px]">
          <Sidebar />
        </div>

        <div className="flex h-[calc(100vh-112px)]">
          {/* Left Panel: Artist Info */}
          <div className="w-1/3 h-full p-8 border-r border-white/10 flex flex-col items-center text-center gap-6 sticky top-0 overflow-y-auto custom-scrollbar">
              <div className="relative w-64 h-64 rounded-full overflow-hidden shadow-2xl ring-4 ring-white/10 shrink-0">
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
          <div className="flex-1 h-full overflow-y-auto p-8 custom-scrollbar">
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

        <Player key={playToken} queue={queue} autoPlay={autoPlay} offsetLeft={280} />
      </div>
    </Protector>
  )
}
