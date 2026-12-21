import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, AudioLines, Heart, ListMusic, Sparkles } from 'lucide-react'

const benefits = [
  { icon: Heart, title: 'Keep what moves you', copy: 'Save the songs you want to come back to.' },
  { icon: ListMusic, title: 'Make it your mix', copy: 'Build playlists for every version of your day.' },
  { icon: Sparkles, title: 'Find your people', copy: 'Follow artists and hear what they share next.' },
]

export default function FeatureMusic() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="grid overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#121615] lg:grid-cols-[.92fr_1.08fr]">
        <div className="relative min-h-[290px] overflow-hidden lg:min-h-[500px]">
          <Image src="/banner.jpg" alt="Abstract color and light from a live music performance" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0c100f]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#121615]" />
          <div aria-hidden="true" className="absolute bottom-5 left-5 flex h-9 items-end gap-1 sm:bottom-7 sm:left-7">{[14, 23, 16, 29, 18, 26, 12, 24, 17, 31, 19, 27, 13, 22].map((height, i) => <span key={i} className="w-1.5 rounded-t-full bg-[var(--user-primary)]" style={{ height }} />)}</div>
          <span className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-white/80 backdrop-blur"><AudioLines size={13} className="text-[var(--user-primary)]" aria-hidden="true" /> In your own rhythm</span>
        </div>
        <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[var(--user-primary)]">Make space for music</p>
          <h2 className="max-w-[520px] text-3xl font-semibold leading-[1.05] tracking-[-.055em] text-white sm:text-[46px]">A little more you in every listen.</h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/55 sm:text-base sm:leading-7">Your collection should sound like you. Start with one song, then follow it wherever it leads.</p>
          <ul className="mt-8 divide-y divide-white/[0.08]">
            {benefits.map(({ icon: Icon, title, copy }) => <li key={title} className="flex gap-3 py-4 first:pt-0 last:pb-0">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-[var(--user-primary)]"><Icon size={17} aria-hidden="true" /></span>
              <span><span className="block text-sm font-semibold text-white">{title}</span><span className="mt-1 block text-xs leading-5 text-white/48 sm:text-sm">{copy}</span></span>
            </li>)}
          </ul>
          <Link href="/signup" className="mt-8 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[var(--user-primary)] px-5 text-sm font-bold text-[#071108] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Build your collection <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
