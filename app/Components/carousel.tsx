'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Pause } from 'lucide-react'
import { toast } from 'sonner'
import { http } from '../axios/axios'
import type { AdminBanner, PageResponse } from '../types'

export default function Carousel() {
  const [banners, setBanners] = useState<AdminBanner[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const banner = banners[activeIndex] ?? null

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<AdminBanner>>('/api/banners/active', { params: { page: 0, size: 10 } })
      .then((response) => {
        if (!cancelled) setBanners(response.content.filter((item) => item.placement === 'Landing page · Hero'))
      })
      .catch(() => {
        if (!cancelled) {
          setBanners([])
          toast.error('Active campaign banners could not be loaded.')
        }
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (banners.length < 2) return
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % banners.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [banners.length])

  function moveBanner(direction: -1 | 1) {
    setActiveIndex((current) => (current + direction + banners.length) % banners.length)
  }

  return (
    <section aria-roledescription="carousel" aria-label="Featured campaigns" className="relative min-h-[680px] overflow-hidden border-b border-white/8 lg:min-h-[760px]">
      {banner?.imageUrl
        ? <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${banner.imageUrl}")`, backgroundSize: banner.imageFit || "cover", backgroundPosition: banner.imagePosition || "center", backgroundRepeat: "no-repeat" }} />
        : <Image src="/Wallpaper.jpg" alt="A dark blue music scene" fill priority className="object-cover object-[68%_center]" />}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,13,14,.98)_0%,rgba(13,13,14,.82)_34%,rgba(13,13,14,.18)_72%,rgba(13,13,14,.42)_100%)]" />

      <div className="relative mx-auto flex min-h-[680px] max-w-[1440px] items-center px-5 pb-16 pt-28 sm:px-8 lg:min-h-[760px] lg:px-12">
        <div className="max-w-[620px]">
          <p className="mb-5 text-sm font-semibold text-[var(--user-primary)]">{banner?.eyebrow || (banner ? 'Featured campaign' : 'Independent music starts here')}</p>
          <h1 className="max-w-[590px] text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl lg:text-[76px]">
            {banner?.title || 'Hear what comes next'}
          </h1>
          <p className="mt-6 max-w-[520px] text-base leading-7 text-white/72 sm:text-lg">
            {banner?.description || 'Find new artists, save the tracks that stay with you, and build playlists for every part of the day.'}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {banner?.targetUrl && <Link href={banner.targetUrl} className="inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--user-primary)] px-5 text-sm font-semibold text-[#171718] transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white">{banner.buttonLabel || 'Explore campaign'}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--user-primary)] px-5 text-sm font-semibold text-[#171718] transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white">
              Start listening
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/home" className="inline-flex h-12 items-center rounded-lg border border-white/18 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-white">
              Explore music
            </Link>
          </div>
        </div>

        {banners.length > 1 && <div className="absolute bottom-8 left-5 flex items-center gap-2 sm:left-8 lg:left-12" aria-label="Carousel controls">
          <button type="button" onClick={() => moveBanner(-1)} aria-label="Previous campaign" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/30 text-white hover:bg-white/10"><ArrowLeft className="h-4 w-4" /></button>
          {banners.map((item, index) => <button key={item.id} type="button" onClick={() => setActiveIndex(index)} aria-label={`Show campaign ${index + 1}`} aria-current={index === activeIndex} className={`h-2.5 rounded-full transition-all ${index === activeIndex ? 'w-7 bg-[var(--user-primary)]' : 'w-2.5 bg-white/50'}`} />)}
          <button type="button" onClick={() => moveBanner(1)} aria-label="Next campaign" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/30 text-white hover:bg-white/10"><ArrowRight className="h-4 w-4" /></button>
        </div>}

        <div className="absolute bottom-8 right-5 hidden w-[280px] rounded-xl border border-white/12 bg-[var(--user-surface)]/92 p-3 shadow-[0_20px_60px_rgba(0,0,0,.32)] backdrop-blur-md sm:block lg:right-12 lg:w-[320px]">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
              <Image src="/track1.jpg" alt="Midnight Drive album art" fill className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">Midnight Drive</p>
              <p className="mt-1 truncate text-xs text-white/55">Luna Harbor</p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/12">
                <div className="h-full w-[64%] rounded-full bg-[var(--user-primary)]" />
              </div>
            </div>
            <button type="button" aria-label="Pause Midnight Drive" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/12 text-white transition-colors hover:bg-white/8">
              <Pause className="h-4 w-4 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
