'use client'
import Link from 'next/link'
import 'swiper/css'
import 'swiper/css/navigation'

export default function FeatureMusic() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#171718] px-6 py-12 text-center sm:px-12 lg:py-16">
        <div className="absolute inset-x-0 bottom-0 flex h-12 items-end justify-center gap-1 opacity-25" aria-hidden="true">
          {[16, 28, 20, 44, 32, 48, 24, 36, 18, 40, 26, 52, 34, 22, 44, 28, 16].map((height, i) => (
            <span key={i} className="w-1 rounded-t-sm bg-[#f16b42]" style={{ height }} />
          ))}
        </div>
        <div className="relative">
          <h2 className="mx-auto max-w-[720px] text-3xl font-semibold tracking-[-0.02em] text-white sm:text-5xl">
            Keep every track you find
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-base leading-7 text-white/62">
            Save music, follow artists, and build playlists without a paywall.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center rounded-lg bg-[#f16b42] px-5 text-sm font-semibold text-[#171718] transition-colors hover:bg-[#ff7b52]">
              Sign up free
            </Link>
            <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/14 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/8">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}