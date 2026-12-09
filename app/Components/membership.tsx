// c:\Users\tienc\Documents\Web Java\wonder_music_fe\app\Components\membership.tsx
'use client'

import Link from 'next/link'
export default function Membership() {
  return (
    <section className="border-y border-white/8 bg-[#111112]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mb-10">
          <p className="mb-2 text-sm text-[#f16b42]">Membership</p>
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">Choose how you listen</h2>
        </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex min-h-[360px] flex-col rounded-xl border border-white/10 bg-[#171718] p-6">
            <div className="text-sm font-medium text-white/70">Free</div>
          <div className="mt-4 text-4xl font-semibold text-white">$0</div>
          <p className="mt-1 text-sm text-white/48">No subscription</p>
          <ul className="mt-8 space-y-3 text-sm text-white/68">
            <li>Ad-supported</li>
            <li>Standard quality</li>
            <li>No community access</li>
          </ul>
          <Link href="/signup" className="mt-auto inline-flex h-11 items-center justify-center rounded-lg border border-white/14 text-sm font-semibold text-white transition-colors hover:bg-white/8">Choose Free</Link>
        </div>
        <div className="flex min-h-[360px] flex-col rounded-xl border border-white/10 bg-[#171718] p-6">
          <div className="text-sm font-medium text-white/70">Basic</div>
          <div className="mt-4 text-4xl font-semibold text-white">$3</div>
          <p className="mt-1 text-sm text-white/48">Per month</p>
          <ul className="mt-8 space-y-3 text-sm text-white/68">
            <li>Ad-supported</li>
            <li>Standard quality</li>
            <li>Community access</li>
          </ul>
          <Link href="/signup" className="mt-auto inline-flex h-11 items-center justify-center rounded-lg border border-white/14 text-sm font-semibold text-white transition-colors hover:bg-white/8">Choose Basic</Link>
        </div>
        <div className="relative flex min-h-[360px] flex-col rounded-xl border border-[#f16b42]/35 bg-[#1d1917] p-6">
          <div className="text-sm font-medium text-[#f16b42]">Pro</div>
          <div className="mt-4 text-4xl font-semibold text-white">$5</div>
          <p className="mt-1 text-sm text-white/48">Per month</p>
          <ul className="mt-8 space-y-3 text-sm text-white/68">
            <li>No ads</li>
            <li>High quality</li>
            <li>Priority support</li>
          </ul>
          <Link href="/signup" className="mt-auto inline-flex h-11 items-center justify-center rounded-lg bg-[#f16b42] text-sm font-semibold text-[#171718] transition-colors hover:bg-[#ff7b52]">Choose Pro</Link>
        </div>
      </div>
      </div>
    </section>
  )
}