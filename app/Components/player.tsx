"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react"
import type { CSSProperties, ChangeEvent } from "react"
import type { Track } from "../types"

type PlayerProps = {
  queue?: Track[]
  autoPlay?: boolean
  offsetLeft?: number | "var(--sidebar-width)"
}

type PlayerStyle = CSSProperties & { "--player-offset": string }

export default function Player({ queue, autoPlay = false, offsetLeft = 0 }: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [playbackError, setPlaybackError] = useState("")
  const tracks = queue ?? []
  const track = tracks.length > 0 ? tracks[index % tracks.length] : undefined
  const trackSrc = track?.src
  const playerOffset = typeof offsetLeft === "number" ? `${offsetLeft}px` : offsetLeft

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !trackSrc) return
    audio.src = trackSrc
    audio.load()
  }, [index, trackSrc])

  useEffect(() => {
    if (!autoPlay || !trackSrc) return
    const audio = audioRef.current
    if (!audio) return
    void audio.play().catch(() => setPlaybackError("Playback could not start. Check the track and try again."))
  }, [autoPlay, trackSrc])

  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = volume
  }, [volume])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play()
        .then(() => setPlaybackError(""))
        .catch(() => setPlaybackError("Playback could not start. Check the track and try again."))
    } else {
      audio.pause()
    }
  }

  function nextTrack() {
    if (tracks.length < 2) return
    setIndex((current) => (current + 1) % tracks.length)
  }

  function previousTrack() {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      setCurrentTime(0)
      return
    }
    if (tracks.length < 2) {
      if (audio) audio.currentTime = 0
      return
    }
    setIndex((current) => (current - 1 + tracks.length) % tracks.length)
  }

  function seek(event: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current
    if (!audio) return
    const time = Number(event.target.value)
    audio.currentTime = time
    setCurrentTime(time)
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00"
    const minutes = Math.floor(seconds / 60)
    return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`
  }

  if (!track) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 lg:left-[var(--player-offset)]"
      style={{ "--player-offset": playerOffset } as PlayerStyle}
    >
      <div className="px-2 pb-2 sm:px-4 sm:pb-4 lg:px-5">
        <section aria-label="Music player" className="relative mx-auto max-w-[1500px] overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#141516]/95 shadow-[0_18px_70px_rgba(0,0,0,0.58)] backdrop-blur-2xl">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--user-primary,#f16b42)]/75 to-transparent" />
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-4 lg:grid-cols-[minmax(0,1fr)_minmax(230px,1.2fr)_minmax(0,1fr)] lg:gap-7 lg:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white/[0.07] ring-1 ring-white/[0.08] sm:h-14 sm:w-14">
                <Image src={track.cover || "/1.jpeg"} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-white sm:text-sm">{track.title}</p>
                <p className="mt-1 truncate text-xs text-white/50">{track.artist}</p>
              </div>
              {track.songId != null && <Link href={`/home/song/${track.songId}`} aria-label={`Open details for ${track.title}`} title="Song details" className="ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/45 transition hover:bg-white/[0.07] hover:text-[var(--user-primary,#f16b42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--user-primary,#f16b42)]">
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>}
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2 sm:gap-3">
                <button type="button" onClick={previousTrack} aria-label="Previous track" className="grid h-9 w-9 place-items-center rounded-full text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                  <SkipBack size={17} fill="currentColor" aria-hidden="true" />
                </button>
                <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--user-primary,#f16b42)] text-[#1a0d08] shadow-[0_4px_18px_rgba(241,107,66,0.25)] transition hover:scale-105 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  {playing ? <Pause size={17} fill="currentColor" aria-hidden="true" /> : <Play size={17} fill="currentColor" className="translate-x-px" aria-hidden="true" />}
                </button>
                <button type="button" onClick={nextTrack} disabled={tracks.length < 2} aria-label="Next track" className="grid h-9 w-9 place-items-center rounded-full text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-25">
                  <SkipForward size={17} fill="currentColor" aria-hidden="true" />
                </button>
              </div>
              <div className="hidden w-full items-center gap-2.5 lg:flex">
                <span className="w-8 text-right text-[10px] tabular-nums text-white/40">{formatTime(currentTime)}</span>
                <input type="range" min={0} max={Math.max(duration, 1)} step={1} value={Math.min(currentTime, duration || 0)} onChange={seek} aria-label="Seek through track" className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--user-primary,#f16b42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" />
                <span className="w-8 text-[10px] tabular-nums text-white/40">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="hidden min-w-0 items-center justify-end gap-3 lg:flex">
              <span className="text-[11px] tabular-nums text-white/35">{tracks.length > 1 ? `${index + 1} / ${tracks.length}` : "NOW PLAYING"}</span>
              <span className="h-4 w-px bg-white/10" />
              <button type="button" onClick={() => setVolume((value) => value === 0 ? 0.85 : 0)} aria-label={volume === 0 ? "Unmute" : "Mute"} className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                {volume === 0 ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
              <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume" className="w-20 cursor-pointer accent-[var(--user-primary,#f16b42)]" />
            </div>

            <div className="col-span-2 flex items-center gap-2 lg:hidden">
              <span className="w-8 text-right text-[10px] tabular-nums text-white/40">{formatTime(currentTime)}</span>
              <input type="range" min={0} max={Math.max(duration, 1)} step={1} value={Math.min(currentTime, duration || 0)} onChange={seek} aria-label="Seek through track" className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--user-primary,#f16b42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" />
              <span className="w-8 text-[10px] tabular-nums text-white/40">{formatTime(duration)}</span>
            </div>
          </div>

          {playbackError && <p role="status" className="px-4 pb-2 text-center text-xs text-rose-300">{playbackError}</p>}
          <audio
            ref={audioRef}
            onTimeUpdate={() => { if (audioRef.current) setCurrentTime(audioRef.current.currentTime) }}
            onLoadedMetadata={() => { if (audioRef.current) setDuration(audioRef.current.duration || 0); setPlaybackError("") }}
            onLoadStart={() => { setCurrentTime(0); setDuration(0) }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => { if (tracks.length > 1) nextTrack(); else setPlaying(false) }}
            onError={() => setPlaybackError("This track could not be loaded. Try another one.")}
            preload="metadata"
          />
        </section>
      </div>
    </div>
  )
}
