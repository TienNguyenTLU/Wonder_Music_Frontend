"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"
import type { SongRating } from "../types"

type Props = {
  averageRating?: number
  ratingCount?: number
  userRating?: number | null
  onRate?: (rating: number) => Promise<SongRating>
  size?: number
}

export default function StarRating({ averageRating = 0, ratingCount = 0, userRating = null, onRate, size = 15 }: Props) {
  const [summary, setSummary] = useState({ averageRating, ratingCount, userRating })
  const [busy, setBusy] = useState(false)
  const displayed = summary.userRating ?? summary.averageRating

  async function rate(value: number) {
    if (!onRate || busy) return
    setBusy(true)
    try {
      const next = await onRate(value)
      setSummary(next)
      toast.success("Rating saved")
    } catch {
      toast.error("Could not save rating")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`${summary.averageRating.toFixed(1)} out of 5 stars from ${summary.ratingCount} ratings`}>
      <span className="inline-flex items-center gap-0.5" aria-label={onRate ? "Rate from 1 to 5 stars" : undefined}>
        {[1, 2, 3, 4, 5].map((value) => onRate ? (
          <button key={value} type="button" disabled={busy} onClick={() => void rate(value)} aria-label={`Rate ${value} ${value === 1 ? "star" : "stars"}`} className="rounded-sm p-0.5 text-amber-300 transition hover:scale-110 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
            <Star size={size} className={displayed >= value ? "fill-current" : ""} aria-hidden="true" />
          </button>
        ) : <Star key={value} size={size} className={displayed >= value ? "fill-amber-300 text-amber-300" : "text-white/20"} aria-hidden="true" />)}
      </span>
      <span className="text-xs tabular-nums text-white/55">{summary.averageRating.toFixed(1)} · {summary.ratingCount}</span>
    </div>
  )
}
