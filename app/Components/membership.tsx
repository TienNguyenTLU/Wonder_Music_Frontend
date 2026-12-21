import Link from 'next/link'
import { ArrowRight, Check, Sparkles } from 'lucide-react'

const plans = [
  { name: 'Free', price: '$0', cadence: 'forever', description: 'A simple place to start listening.', features: ['Ad-supported listening', 'Standard audio quality', 'Save songs and make playlists'], action: 'Get started', featured: false },
  { name: 'Basic', price: '$3', cadence: 'per month', description: 'More ways to make music yours.', features: ['Everything in Free', 'Community access', 'Support independent artists'], action: 'Choose Basic', featured: false },
  { name: 'Pro', price: '$5', cadence: 'per month', description: 'A more focused listening space.', features: ['Everything in Basic', 'Ad-free listening', 'High quality audio'], action: 'Choose Pro', featured: true },
]

export default function Membership() {
  return (
    <section id="membership" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="mx-auto mb-4 grid h-10 w-10 place-items-center rounded-full border border-[var(--user-primary)]/25 bg-[var(--user-primary)]/10 text-[var(--user-primary)]"><Sparkles size={17} aria-hidden="true" /></span>
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[var(--user-primary)]">Listen your way</p>
        <h2 className="text-3xl font-semibold tracking-[-.055em] text-white sm:text-[42px]">Pick the plan that feels right.</h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/50 sm:text-base">Start free. Find the listening experience that works for you.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {plans.map((plan) => <article key={plan.name} className={`relative flex min-h-[410px] flex-col rounded-2xl border p-6 sm:p-7 ${plan.featured ? 'border-[var(--user-primary)]/45 bg-[linear-gradient(150deg,color-mix(in_srgb,var(--user-primary)_10%,#141817),#111413_55%)] shadow-[0_20px_70px_color-mix(in_srgb,var(--user-primary)_8%,transparent)]' : 'border-white/[0.08] bg-[#121615]'}`}>
          {plan.featured && <span className="absolute right-5 top-5 rounded-full bg-[var(--user-primary)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-[#071108]">Most listening freedom</span>}
          <p className="text-sm font-semibold text-white/80">{plan.name}</p>
          <div className="mt-5 flex items-baseline gap-2"><span className="text-4xl font-semibold tracking-[-.06em] text-white">{plan.price}</span><span className="text-xs text-white/45">{plan.cadence}</span></div>
          <p className="mt-2 min-h-10 text-sm leading-5 text-white/50">{plan.description}</p>
          <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-5">{plan.features.map((feature) => <li key={feature} className="flex items-center gap-2.5 text-sm text-white/70"><Check size={15} className="shrink-0 text-[var(--user-primary)]" aria-hidden="true" />{feature}</li>)}</ul>
          <Link href="/signup" className={`mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${plan.featured ? 'bg-[var(--user-primary)] text-[#071108] hover:brightness-110' : 'border border-white/15 text-white hover:border-white/30 hover:bg-white/[0.05]'}`}>{plan.action}<ArrowRight size={15} aria-hidden="true" /></Link>
        </article>)}
      </div>
      <p className="mt-5 text-center text-xs text-white/35">Plan details and availability may vary by region.</p>
    </section>
  )
}
