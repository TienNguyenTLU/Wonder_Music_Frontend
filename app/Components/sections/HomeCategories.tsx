"use client"

import Image from "next/image"
import Link from "next/link"
import { memo, useEffect, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { http } from "../../axios/axios"
import { subscribeToAdminLiveUpdates } from "../../lib/adminLiveUpdates"
import { getErrorMessage } from "../../lib/errors"
import type { Genre } from "../../types"

function HomeCategories() {
  const [categories, setCategories] = useState<Genre[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    const refresh = () => {
      http.get<Genre[]>("/api/genres")
        .then((data) => {
          if (cancelled) return
          setCategories(Array.isArray(data) ? data : [])
          setError("")
        })
        .catch((err: unknown) => {
          if (!cancelled) setError(getErrorMessage(err, "Genres could not be loaded."))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }
    refresh()
    const unsubscribe = subscribeToAdminLiveUpdates("genres", refresh)
    return () => { cancelled = true; unsubscribe() }
  }, [])

  return (
    <section aria-labelledby="home-categories-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">Start with a feeling</p>
          <h2 id="home-categories-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Find your frequency</h2>
        </div>
        <Link
          href="/category"
          prefetch
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-white/55 transition hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          All genres <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-200">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="aspect-[1.25] rounded-2xl bg-white/[0.06] motion-safe:animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-8 text-sm text-white/50">Genres will appear here once they’re available.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.slice(0, 10).map((category, index) => (
            <Link
              key={category.id ?? category.name}
              href={`/category?id=${encodeURIComponent(String(category.id ?? ""))}`}
              prefetch={false}
              className="group relative isolate aspect-[1.25] overflow-hidden rounded-2xl bg-[#17120f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42]"
            >
              <Image
                src={category.imageUrl || "/1.jpeg"}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/5" />
              <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/25 text-xs font-medium text-white/80 backdrop-blur">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute inset-x-4 bottom-4 text-base font-semibold tracking-tight text-white sm:text-lg">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(HomeCategories)
