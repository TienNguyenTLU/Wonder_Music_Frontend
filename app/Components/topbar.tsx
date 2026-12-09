'use client'

import Link from 'next/link'
export default function TopBar() {
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 text-lg font-semibold text-white">
            <span className="grid h-8 w-8 grid-cols-3 items-end gap-[2px] rounded-full border border-white/20 p-[7px]" aria-hidden="true">
              <span className="h-2 rounded-sm bg-[#f16b42]" />
              <span className="h-4 rounded-sm bg-[#f16b42]" />
              <span className="h-3 rounded-sm bg-[#f16b42]" />
            </span>
            Wonder Music
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-white/75 md:flex" aria-label="Primary navigation">
            <Link href="/home/music" className="transition-colors hover:text-white">Music</Link>
            <Link href="/home/artists" className="transition-colors hover:text-white">Artists</Link>
            <Link href="/home" className="transition-colors hover:text-white">Explore</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="hidden text-sm text-white/80 transition-colors hover:text-white sm:block">Log in</Link>
          <Link href="/signup" className="rounded-lg bg-[#f4f1ec] px-4 py-2.5 text-sm font-semibold text-[#171718] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-white">Sign up</Link>
        </div>
      </div>
    </header>
  )
}