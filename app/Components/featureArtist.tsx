import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, AudioLines, Mic2, MoveUpRight } from 'lucide-react'

const notes = [
  { number: '01', title: 'New voices', copy: 'Hear a point of view you haven’t met yet.', image: '/avatar-default.svg', tone: 'from-emerald-300/20' },
  { number: '02', title: 'Fresh releases', copy: 'Catch the latest tracks as they arrive.', image: '/banner.jpg', tone: 'from-violet-300/20' },
  { number: '03', title: 'Local favorites', copy: 'Find the artists making waves near you.', image: '/Wallpaper.jpg', tone: 'from-amber-200/20' },
]

export default function FeatureArtist() {
  return (
    <section id="artists" className="border-y border-white/[0.07] bg-[#0d1010]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[var(--user-primary)]">People make the music</p><h2 className="text-3xl font-semibold tracking-[-.055em] text-white sm:text-[42px]">The next voice you love<br className="hidden sm:block" /> could be right here.</h2></div>
          <Link href="/home/artists" className="group inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-white/65 transition hover:text-[var(--user-primary)] sm:self-auto">Meet the artists <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {notes.map((item) => <Link key={item.number} href="/home/artists" className="group relative isolate min-h-[310px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151918] p-5 transition hover:border-[var(--user-primary)]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)] sm:p-6">
            <Image src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="-z-20 object-cover opacity-30 transition duration-500 group-hover:scale-[1.025] group-hover:opacity-40" />
            <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-gradient-to-br ${item.tone} via-[#101413]/85 to-[#101413]`} />
            <div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-[.16em] text-white/45">{item.number}</span><span className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition group-hover:border-[var(--user-primary)] group-hover:text-[var(--user-primary)]"><MoveUpRight size={15} aria-hidden="true" /></span></div>
            <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-6"><span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-black/25 text-[var(--user-primary)]"><Mic2 size={19} aria-hidden="true" /></span><h3 className="text-xl font-semibold tracking-tight text-white">{item.title}</h3><p className="mt-1.5 max-w-xs text-sm leading-6 text-white/60">{item.copy}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-[var(--user-primary)]">Explore <AudioLines size={14} aria-hidden="true" /></span></div>
          </Link>)}
        </div>
      </div>
    </section>
  )
}
