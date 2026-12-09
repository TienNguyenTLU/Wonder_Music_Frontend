import Link from 'next/link'
export default function Footer() {
  return (
    <footer className="border-t border-white/8 text-sm text-white/55">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-base font-semibold text-white">Wonder Music</div>
            <div className="mt-2">123 Music Avenue, Wonderland, USA</div>
          </div>
          <nav className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3" aria-label="Footer navigation">
            <Link href="#" className="transition-colors hover:text-white">Directory</Link>
            <Link href="#" className="transition-colors hover:text-white">About</Link>
            <Link href="#" className="transition-colors hover:text-white">Artist resources</Link>
            <Link href="#" className="transition-colors hover:text-white">Newsroom</Link>
            <Link href="#" className="transition-colors hover:text-white">Jobs</Link>
            <Link href="#" className="transition-colors hover:text-white">Developers</Link>
            <Link href="#" className="transition-colors hover:text-white">Help</Link>
            <Link href="#" className="transition-colors hover:text-white">Legal</Link>
            <Link href="#" className="transition-colors hover:text-white">Privacy</Link>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/8 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>© 2026 Wonder Music</div>
          <div>English (US)</div>
        </div>
      </div>
    </footer>
  )
}