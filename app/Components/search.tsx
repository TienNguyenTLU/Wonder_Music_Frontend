'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
type SearchBarProps = {
  placeholder?: string
  onSearch?: (term: string) => void
  defaultValue?: string
}

export default function SearchBar({ placeholder = 'Search music, artists, playlists...', onSearch, defaultValue = '' }: SearchBarProps) {
  const [term, setTerm] = useState(defaultValue)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    onSearch?.(term.trim())
  }

  return (
    <section className="border-b border-white/8">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm text-[#f16b42]">Find your next listen</p>
            <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">Explore Wonder Music</h2>
          </div>
          <Link href="/home/upload" className="text-sm font-medium text-white/65 transition-colors hover:text-white">Upload a track</Link>
        </div>
        <form role="search" onSubmit={submit} className="relative">
        <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/48" aria-hidden="true" />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={placeholder}
          className="h-16 w-full rounded-xl border border-white/10 bg-[#171718] pl-14 pr-32 text-base text-white placeholder:text-white/38 transition-colors focus:border-white/25 focus:outline-none"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 h-12 -translate-y-1/2 rounded-lg bg-[#f4f1ec] px-5 text-sm font-semibold text-[#171718] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-[#f16b42]"
        >
          Search
        </button>
      </form>
      </div>
    </section>
  )
}