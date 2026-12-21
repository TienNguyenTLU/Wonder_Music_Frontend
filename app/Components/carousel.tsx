'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowLeft, ArrowRight, AudioLines, Headphones, Sparkles } from 'lucide-react'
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
      .then((response) => { if (!cancelled) setBanners(response.content.filter((item) => item.placement === 'Landing page · Hero')) })
      .catch(() => { if (!cancelled) toast.error('Active campaign banners could not be loaded.') })
    return () => { cancelled = true }
  }, [])

  function moveBanner(direction: -1 | 1) {
    if (!banners.length) return
    setActiveIndex((current) => (current + direction + banners.length) % banners.length)
  }

  return (
    <section aria-roledescription={banners.length > 1 ? 'carousel' : undefined} aria-label="Featured music" className="relative isolate min-h-[720px] overflow-hidden bg-[#090b0d] sm:min-h-[780px]">
      {banner?.imageUrl
        ? <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover" style={{ backgroundImage: `url("${banner.imageUrl}")`, backgroundSize: banner.imageFit || 'cover', backgroundPosition: banner.imagePosition || 'center', backgroundRepeat: 'no-repeat' }} />
        : <Image src="/Wallpaper.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[68%_center]" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#080a0b_0%,rgba(8,10,11,.94)_27%,rgba(8,10,11,.56)_58%,rgba(8,10,11,.25)_100%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#090b0d_0%,transparent_42%,rgba(9,11,13,.35)_100%)]" />

      <div className="mx-auto flex min-h-[720px] max-w-[1440px] items-center px-5 pb-24 pt-28 sm:min-h-[780px] sm:px-8 lg:px-12">
        <div className="max-w-[690px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--user-primary)]/30 bg-black/25 px-3.5 py-2 text-xs font-semibold tracking-wide text-[var(--user-primary)] backdrop-blur-sm">
            <Sparkles size={14} aria-hidden="true" /> {banner?.eyebrow || (banner ? 'Featured campaign' : 'A home for the songs you love')}
          </div>
          <h1 className="max-w-[660px] text-[clamp(3.5rem,8.5vw,7.4rem)] font-semibold leading-[.88] tracking-[-.075em] text-white">
            {banner?.title || <>Find the sound<br /><span className="text-[var(--user-primary)]">that finds you.</span></>}
          </h1>
          <p className="mt-7 max-w-[510px] text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
            {banner?.description || 'Meet independent artists, uncover your next repeat, and make a little room for music that feels like yours.'}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={banner?.targetUrl || '/signup'} className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[var(--user-primary)] px-6 text-sm font-bold text-[#071108] shadow-[0_8px_36px_color-mix(in_srgb,var(--user-primary)_22%,transparent)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white">
              <Headphones size={17} aria-hidden="true" /> {banner ? (banner.buttonLabel || 'Explore campaign') : 'Start listening'} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/login" className="inline-flex h-13 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-6 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--user-primary)]">Already a member? Log in</Link>
          </div>
          <a href="#discover" className="mt-14 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-white/45 transition hover:text-white/75">
            Scroll to discover <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>

        <div aria-hidden="true" className="absolute bottom-9 right-5 hidden w-[290px] rounded-2xl border border-white/15 bg-[#111516]/80 p-4 shadow-2xl backdrop-blur-xl md:block lg:right-12 lg:w-[330px]">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl"><Image src="/banner.jpg" alt="" fill sizes="56px" className="object-cover" /></div>
            <div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--user-primary)]">Your next favorite</p><p className="mt-1 truncate text-sm font-semibold text-white">Made for the moment</p><p className="mt-0.5 truncate text-xs text-white/50">Discover something new</p></div>
            <AudioLines size={20} className="shrink-0 text-[var(--user-primary)]" />
          </div>
          <div className="mt-4 flex h-7 items-end gap-1 opacity-70">{[10, 20, 14, 25, 16, 27, 12, 22, 17, 28, 11, 19, 25, 14, 21, 10, 18, 26, 13, 22, 15, 28, 11, 19].map((height, index) => <span key={index} className="flex-1 rounded-t-full bg-[var(--user-primary)]" style={{ height }} />)}</div>
        </div>

        {banners.length > 1 && <div className="absolute bottom-8 left-5 flex items-center gap-2 sm:left-8 lg:left-12" aria-label="Campaign controls">
          <button type="button" onClick={() => moveBanner(-1)} aria-label="Previous campaign" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/30 text-white transition hover:bg-white/10"><ArrowLeft size={16} aria-hidden="true" /></button>
          <span className="min-w-12 text-center text-xs tabular-nums text-white/65">{String(activeIndex + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => moveBanner(1)} aria-label="Next campaign" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/30 text-white transition hover:bg-white/10"><ArrowRight size={16} aria-hidden="true" /></button>
        </div>}
      </div>
    </section>
  )
}
