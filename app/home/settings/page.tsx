"use client"

import Link from "next/link"
import type { CSSProperties } from "react"
import { ArrowLeft, Languages } from "lucide-react"

const settingsLayoutStyle = {
  "--sidebar-width": "clamp(14rem, 22vw, 17rem)",
} as CSSProperties

export default function UserSettingsPage() {
  return (
    <div className="min-h-screen bg-[var(--user-background)] text-[var(--user-text)]" style={settingsLayoutStyle}>
      <main className="min-w-0 px-4 pb-20 pt-[92px] sm:px-7 lg:ml-[var(--sidebar-width)] lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-4xl">
          <Link href="/home" className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9632c]">
            <ArrowLeft size={17} aria-hidden="true" />
            Back to listening room
          </Link>

          <header className="mb-7">
            <p className="text-sm font-medium text-[#e9632c]">Your account</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Settings</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">Manage your Wonder Music preferences.</p>
          </header>

          <div className="space-y-5">
            <section aria-labelledby="language-heading" className="rounded-2xl border border-white/[0.09] bg-[#141416] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e9632c]/10 text-[#e9632c]">
                  <Languages size={18} aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <h2 id="language-heading" className="text-base font-semibold text-white">Language</h2>
                  <p id="language-help" className="mt-1 text-sm leading-5 text-white/50">Language selection is coming soon.</p>
                  <select
                    aria-label="Language"
                    aria-describedby="language-help"
                    disabled
                    value="coming-soon"
                    className="mt-4 h-11 w-full max-w-md rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white/45 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <option value="coming-soon">Language selection coming soon</option>
                  </select>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
