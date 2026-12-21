"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Pause, Play, SkipBack, SkipForward, Volume2 } from "lucide-react"
import type { CSSProperties, ChangeEvent } from "react"
import type { Track } from "../types"

type PlayerProps = {
  queue?: Track[]
  autoPlay?: boolean
  offsetLeft?: number | "var(--sidebar-width)"
}

type PlayerStyle = CSSProperties & {
  "--player-offset": string
}

export default function Player({ queue, autoPlay = false, offsetLeft = 0 }: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.9)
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
    void audio.play().catch((error: unknown) => {
      console.error("Audio playback could not start.", error)
    })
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
    if (tracks.length === 0) return
    setIndex((current) => (current + 1) % tracks.length)
  }

  function previousTrack() {
    if (tracks.length === 0) return
    setIndex((current) => (current - 1 + tracks.length) % tracks.length)
  }

  function seek(event: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current
    if (!audio) return
    const time = Number(event.target.value)
    audio.currentTime = time
    setCurrentTime(time)
  }

  function changeVolume(event: ChangeEvent<HTMLInputElement>) {
    setVolume(Number(event.target.value))
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00"
    const minutes = Math.floor(seconds / 60)
    const remainder = Math.floor(seconds % 60)
    return `${minutes}:${remainder.toString().padStart(2, "0")}`
  }

  if (!track) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 lg:left-[var(--player-offset)]"
      style={{ "--player-offset": playerOffset } as PlayerStyle}
    >
      <div className="px-2 pb-2 sm:px-5 sm:pb-4">
        <div className="rounded-2xl border border-white/[0.1] bg-[#111318]/95 px-3 py-3 shadow-[0_12px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:px-5">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/[0.08] sm:h-12 sm:w-12">
              <Image src={track.cover || "/1.jpeg"} alt="" fill sizes="48px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1 sm:max-w-[220px]">
              <p className="truncate text-sm font-semibold text-white">{track.title}</p>
              <p className="mt-1 truncate text-xs text-white/50">{track.artist}</p>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:ml-0 sm:gap-2">
              <button
                type="button"
                onClick={previousTrack}
                aria-label="Previous track"
                className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
              >
                <SkipBack size={18} fill="currentColor" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause" : "Play"}
                className="grid h-11 w-11 place-items-center rounded-full bg-[var(--user-primary,#1ed760)] text-[#071108] transition hover:scale-[1.04] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {playing ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
              >
                <SkipForward size={18} fill="currentColor" aria-hidden="true" />
              </button>
            </div>

            <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
              <span className="w-9 text-right text-[11px] tabular-nums text-white/45">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                step={1}
                value={Math.min(currentTime, duration || 0)}
                onChange={seek}
                aria-label="Seek through track"
                className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[var(--user-primary,#1ed760)]"
              />
              <span className="w-9 text-[11px] tabular-nums text-white/45">{formatTime(duration)}</span>
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <Volume2 size={17} className="text-white/55" aria-hidden="true" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={changeVolume}
                aria-label="Volume"
                className="w-20 cursor-pointer accent-[var(--user-primary,#1ed760)]"
              />
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2 sm:hidden">
            <span className="w-8 text-right text-[10px] tabular-nums text-white/45">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={1}
              value={Math.min(currentTime, duration || 0)}
              onChange={seek}
              aria-label="Seek through track"
              className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--user-primary,#1ed760)]"
            />
            <span className="w-8 text-[10px] tabular-nums text-white/45">{formatTime(duration)}</span>
          </div>

          {playbackError && <p role="status" className="mt-2 text-xs text-rose-300">{playbackError}</p>}

          <audio
            ref={audioRef}
            onTimeUpdate={() => {
              if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
            }}
            onLoadedMetadata={() => {
              if (audioRef.current) setDuration(audioRef.current.duration || 0)
            }}
            onLoadStart={() => {
              setCurrentTime(0)
              setDuration(0)
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={nextTrack}
            onError={() => setPlaybackError("This track could not be loaded. Try another one.")}
            preload="metadata"
          />
        </div>
      </div>
    </div>
  )
}
