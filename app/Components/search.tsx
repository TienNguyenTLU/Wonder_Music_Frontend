import Link from 'next/link'
import { ArrowRight, Compass, Disc3, Mic2, Radio } from 'lucide-react'

const paths = [
  { href: '/home/music', icon: Disc3, title: 'Songs', detail: 'Find your next repeat', color: 'from-emerald-400/20 to-transparent' },
  { href: '/home/artists', icon: Mic2, title: 'Artists', detail: 'Meet the voices behind it', color: 'from-violet-400/20 to-transparent' },
  { href: '/home/genres', icon: Radio, title: 'Genres', detail: 'Follow the feeling', color: 'from-amber-300/20 to-transparent' },
]

export default function SearchBar() {
  return (
    <section id="discover" className="relative border-y border-white/[0.07] bg-[#0d1010]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[var(--user-primary)]">Take the long way around</p>
            <h2 className="text-3xl font-semibold tracking-[-.055em] text-white sm:text-[42px]">A new favorite is<br className="hidden sm:block" /> closer than you think.</h2>
          </div>
          <Link href="/home" className="group inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-white/65 transition hover:text-[var(--user-primary)] sm:self-auto">
            Explore all music <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {paths.map(({ href, icon: Icon, title, detail, color }, index) => <Link key={href} href={href} className={`group relative isolate flex min-h-[150px] items-end overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${color} from-0% via-[#151919] via-40% to-[#111414] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--user-primary)]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]`}>
            <span className="absolute right-4 top-3 text-5xl font-semibold tracking-[-.08em] text-white/[0.035]">0{index + 1}</span>
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-black/20 text-[var(--user-primary)]"><Icon size={19} aria-hidden="true" /></span>
            <span className="ml-4"><span className="block text-base font-semibold text-white">{title}</span><span className="mt-1 block text-sm text-white/50">{detail}</span></span>
            <ArrowRight size={17} className="ml-auto self-center text-white/35 transition group-hover:translate-x-1 group-hover:text-[var(--user-primary)]" aria-hidden="true" />
          </Link>)}
        </div>
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--user-primary)]/10 text-[var(--user-primary)]"><Compass size={18} aria-hidden="true" /></span><p className="text-sm text-white/65">Have a sound in mind? Browse the full collection and make it yours.</p></div>
          <Link href="/signup" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#111] transition hover:bg-[var(--user-primary)]">Join Wonder Music <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
