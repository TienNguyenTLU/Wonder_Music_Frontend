import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#080a0a]">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <div className="flex flex-col gap-9 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <BrandLogo href="/" />
            <p className="mt-4 text-sm leading-6 text-white/45">Discover music that feels like yours.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/55">
            <Link href="/home/music" className="transition hover:text-white">Explore music</Link>
            <Link href="/home/artists" className="transition hover:text-white">Artists</Link>
            <Link href="/signup" className="transition hover:text-white">Create account</Link>
            <Link href="/login" className="transition hover:text-white">Log in</Link>
          </nav>
        </div>
        <div className="mt-9 flex flex-col gap-3 border-t border-white/[0.08] pt-5 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Wonder Music</p>
          <a href="#top" className="inline-flex items-center gap-1.5 transition hover:text-white">Back to top <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}
