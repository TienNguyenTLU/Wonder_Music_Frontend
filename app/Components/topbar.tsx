'use client'

import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import BrandLogo from './BrandLogo'

export default function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between border-b border-white/[0.08] px-5 sm:px-8 lg:px-12">
        <BrandLogo href="/" />
        <nav className="hidden items-center gap-8 text-sm text-white/65 md:flex" aria-label="Primary navigation">
          <a href="#discover" className="transition hover:text-white">Discover</a>
          <a href="#artists" className="transition hover:text-white">Artists</a>
          <a href="#membership" className="transition hover:text-white">Membership</a>
        </nav>
        <div className="hidden items-center gap-5 sm:flex">
          <Link href="/login" className="text-sm font-medium text-white/70 transition hover:text-white">Log in</Link>
          <Link href="/signup" className="inline-flex h-10 items-center rounded-full bg-[var(--user-primary)] px-5 text-sm font-bold text-[#071108] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Create account</Link>
        </div>
        <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 text-white sm:hidden">
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
      {menuOpen && <nav aria-label="Mobile navigation" className="absolute inset-x-0 top-[76px] border-b border-white/10 bg-[#0b0d0b] p-4 shadow-2xl sm:hidden">
        <a href="#discover" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-sm text-white/80">Discover music</a>
        <a href="#artists" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-sm text-white/80">Artists</a>
        <a href="#membership" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-sm text-white/80">Membership</a>
        <div className="mt-2 flex gap-3 border-t border-white/10 pt-3">
          <Link href="/login" onClick={() => setMenuOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-xl border border-white/15 text-sm text-white">Log in</Link>
          <Link href="/signup" onClick={() => setMenuOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-xl bg-[var(--user-primary)] text-sm font-bold text-[#071108]">Create account</Link>
        </div>
      </nav>}
    </header>
  )
}
