"use client"

import Link from "next/link"
import { useState, type CSSProperties } from "react"
import { ArrowLeft, Check, Languages, Moon, Sun } from "lucide-react"
import Sidebar from "../../Components/sidebar"
import Protector from "../../Components/Protector"
import { useUserAppearance } from "../../Components/UserThemeProvider"

const settingsLayoutStyle = {
  "--sidebar-width": "clamp(14rem, 22vw, 17rem)",
} as CSSProperties

export default function UserSettingsPage() {
  const { accentColor, colorMode, primaryColor, updateAccentColor, updateColorMode } = useUserAppearance()
  const [error, setError] = useState("")

  function applyPreference(update: () => void) {
    try {
      update()
      setError("")
    } catch {
      setError("Your appearance settings could not be saved in this browser.")
    }
  }

  return (
    <Protector>
      <div className="min-h-screen bg-[var(--user-background)] text-[#f3f1ee]" style={settingsLayoutStyle}>
        <Sidebar />
        <main className="min-w-0 px-4 pb-20 pt-[92px] sm:px-7 lg:ml-[var(--sidebar-width)] lg:px-10 lg:pb-12 lg:pt-10">
          <div className="mx-auto max-w-4xl">
            <Link href="/home" className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-white/60 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]">
              <ArrowLeft size={17} aria-hidden="true" />
              Back to listening room
            </Link>

            <header className="mb-7">
              <p className="text-sm font-medium text-[var(--user-primary)]">Your account</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Settings</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">Personalize the look and feel of Wonder Music.</p>
            </header>

            {error && <p role="alert" className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] px-4 py-3 text-sm text-rose-100">{error}</p>}

            <div className="space-y-5">
              <section aria-labelledby="appearance-color-heading" className="rounded-2xl border border-white/[0.09] bg-[var(--user-surface)] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--user-primary)]/10 text-[var(--user-primary)]">
                    <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: primaryColor }} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="appearance-color-heading" className="text-base font-semibold text-white">Accent color</h2>
                    <p className="mt-1 text-sm leading-5 text-white/50">Choose the highlight color used across the app. Changes are saved on this device.</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <label className="inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/[0.06] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--user-primary)]">
                    <input
                      type="color"
                      aria-label="Choose accent color"
                      value={primaryColor}
                      onChange={(event) => applyPreference(() => updateAccentColor(event.target.value))}
                      className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0"
                    />
                    <span>Pick a color</span>
                  </label>
                  <code className="text-xs uppercase tracking-wide text-white/45">{primaryColor}</code>
                  <button
                    type="button"
                    disabled={accentColor === null}
                    onClick={() => applyPreference(() => updateAccentColor(null))}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white/60 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--user-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Check size={15} aria-hidden="true" />
                    Use site default
                  </button>
                </div>
              </section>

              <section aria-labelledby="appearance-mode-heading" className="rounded-2xl border border-white/[0.09] bg-[var(--user-surface)] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--user-primary)]/10 text-[var(--user-primary)]">
                    {colorMode === "dark" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
                  </span>
                  <div>
                    <h2 id="appearance-mode-heading" className="text-base font-semibold text-white">Color mode</h2>
                    <p className="mt-1 text-sm leading-5 text-white/50">Choose a light or dark appearance for user pages.</p>
                  </div>
                </div>
                <div className="mt-5 grid max-w-md grid-cols-2 gap-3">
                  {([
                    { mode: "dark", label: "Dark", icon: Moon },
                    { mode: "light", label: "Light", icon: Sun },
                  ] as const).map(({ mode, label, icon: Icon }) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={colorMode === mode}
                      onClick={() => applyPreference(() => updateColorMode(mode))}
                      className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)] ${
                        colorMode === mode
                          ? "border-[var(--user-primary)] bg-[var(--user-primary)]/10 text-[var(--user-primary)]"
                          : "border-white/10 text-white/60 hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      <Icon size={17} aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </div>
              </section>

              <section aria-labelledby="language-heading" className="rounded-2xl border border-white/[0.09] bg-[var(--user-surface)] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--user-primary)]/10 text-[var(--user-primary)]">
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
                      className="mt-4 h-11 w-full max-w-md rounded-lg border border-white/10 bg-black/10 px-3 text-sm text-white/45 disabled:cursor-not-allowed disabled:opacity-70"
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
    </Protector>
  )
}
