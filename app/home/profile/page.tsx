"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react"
import { ArrowLeft, ImagePlus, Save, UserRound } from "lucide-react"
import { toast } from "sonner"
import { userApi } from "../../axios/axios"
import { getErrorMessage } from "../../lib/errors"
import type { UserProfile } from "../../types"

const profileLayoutStyle = {
  "--sidebar-width": "clamp(14rem, 22vw, 17rem)",
} as CSSProperties

export default function ProfileManagementPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [displayName, setDisplayName] = useState("")
  const [bio, setBio] = useState("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState("")
  const [backgroundPreview, setBackgroundPreview] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const avatarInput = useRef<HTMLInputElement>(null)
  const backgroundInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    userApi.me()
      .then((data) => {
        if (cancelled) return
        setProfile(data)
        setDisplayName(data.displayname || "")
        setBio(data.bio || "")
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setError(getErrorMessage(loadError, "Your profile could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
  }, [avatarPreview])

  useEffect(() => () => {
    if (backgroundPreview) URL.revokeObjectURL(backgroundPreview)
  }, [backgroundPreview])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return
    if (!displayName.trim()) {
      setError("Enter a display name.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const updated = await userApi.updateProfile({
        email: profile.email,
        displayname: displayName.trim(),
        bio: bio.trim(),
      }, avatarFile || undefined, backgroundFile || undefined)
      setProfile(updated)
      setDisplayName(updated.displayname || "")
      setBio(updated.bio || "")
      setAvatarFile(null)
      setBackgroundFile(null)
      setAvatarPreview("")
      setBackgroundPreview("")
      if (avatarInput.current) avatarInput.current.value = ""
      if (backgroundInput.current) backgroundInput.current.value = ""
      toast.success("Profile updated")
    } catch (saveError: unknown) {
      const message = getErrorMessage(saveError, "Your profile could not be saved.")
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const avatarSrc = avatarPreview || profile?.avatarUrl || "/avatar-default.svg"
  const backgroundSrc = backgroundPreview || profile?.backgroundUrl

  return (
    <div className="min-h-screen bg-[var(--user-background)] text-[var(--user-text)] transition-colors duration-200" style={profileLayoutStyle}>
        <main className="min-w-0 px-4 pb-20 pt-[92px] sm:px-7 lg:ml-[var(--sidebar-width)] lg:px-10 lg:pb-12 lg:pt-10">
          <div className="mx-auto max-w-5xl">
            <Link href="/home" className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-[var(--user-text-muted)] transition-colors hover:text-[var(--user-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]">
              <ArrowLeft size={17} aria-hidden="true" />
              Back to listening room
            </Link>

            <header className="mb-7">
              <p className="text-sm font-medium text-[var(--user-primary)]">Your account</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Profile management</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">Update your account name, photos, and bio.</p>
            </header>

            {error && <p role="alert" className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] px-4 py-3 text-sm text-rose-100">{error}</p>}
            {loading ? (
              <div role="status" className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-12 text-center text-sm text-white/55">Loading your profile…</div>
            ) : profile ? (
              <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
                <form onSubmit={saveProfile} className="rounded-2xl border border-white/[0.09] bg-[var(--user-surface)] p-4 sm:p-6">
                  <section aria-label="Profile preview">
                    <div
                      className="profile-preview relative flex min-h-48 items-end overflow-hidden rounded-xl border border-white/10 bg-cover bg-center p-5 sm:min-h-56"
                      style={{
                        backgroundImage: backgroundSrc
                          ? `linear-gradient(0deg, rgba(0,0,0,.72), rgba(0,0,0,.08)), url("${backgroundSrc}")`
                          : "linear-gradient(135deg, #3f1c2d, #173b46 55%, #15120f)",
                      }}
                    >
                      <div className="relative flex items-end gap-4">
                        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white/70 bg-black/30 shadow-lg sm:h-24 sm:w-24">
                          <Image src={avatarSrc} alt="Profile avatar preview" fill unoptimized sizes="96px" className="object-cover" />
                        </span>
                        <span className="pb-1">
                          <span className="block text-xl font-semibold text-white">{displayName || "Your name"}</span>
                          <span className="mt-1 block max-w-lg text-sm text-white/80">{bio || "Add a short bio to introduce yourself."}</span>
                        </span>
                      </div>
                    </div>
                  </section>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="profile-display-name" className="mb-1.5 block text-sm font-medium text-white/80">Display name</label>
                      <input
                        id="profile-display-name"
                        required
                        minLength={1}
                        maxLength={120}
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        className="h-11 w-full rounded-lg border border-white/15 bg-black/20 px-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[var(--user-primary)] focus:ring-2 focus:ring-[var(--user-primary)]/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-white/80">Email</label>
                      <input
                        id="profile-email"
                        type="email"
                        readOnly
                        value={profile.email || ""}
                        className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white/55 outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <label htmlFor="profile-bio" className="text-sm font-medium text-white/80">Bio</label>
                      <span className="text-xs text-white/40">{bio.length}/1000</span>
                    </div>
                    <textarea
                      id="profile-bio"
                      maxLength={1000}
                      rows={4}
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      placeholder="Tell people a little about yourself"
                      className="w-full resize-y rounded-lg border border-white/15 bg-black/20 px-3 py-2.5 text-sm leading-6 text-white outline-none transition placeholder:text-white/35 focus:border-[var(--user-primary)] focus:ring-2 focus:ring-[var(--user-primary)]/20"
                    />
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="profile-avatar" className="mb-1.5 block text-sm font-medium text-white/80">Profile photo</label>
                      <input
                        ref={avatarInput}
                        id="profile-avatar"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null
                          setAvatarFile(file)
                          setAvatarPreview(file ? URL.createObjectURL(file) : "")
                        }}
                        className="block min-h-11 w-full cursor-pointer rounded-lg border border-[var(--user-border)] bg-[var(--user-surface-elevated)] text-xs text-[var(--user-text-muted)] file:mr-3 file:h-11 file:border-0 file:bg-[var(--user-surface-hover)] file:px-3 file:text-xs file:font-semibold file:text-[var(--user-text)] hover:file:opacity-90"
                      />
                      <p className="mt-1.5 text-xs text-[var(--user-text-subtle)]">JPEG, PNG, WebP, GIF or AVIF · max 10 MB</p>
                    </div>
                    <div>
                      <label htmlFor="profile-background" className="mb-1.5 block text-sm font-medium text-[var(--user-text)]">Profile background</label>
                      <input
                        ref={backgroundInput}
                        id="profile-background"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null
                          setBackgroundFile(file)
                          setBackgroundPreview(file ? URL.createObjectURL(file) : "")
                        }}
                        className="block min-h-11 w-full cursor-pointer rounded-lg border border-[var(--user-border)] bg-[var(--user-surface-elevated)] text-xs text-[var(--user-text-muted)] file:mr-3 file:h-11 file:border-0 file:bg-[var(--user-surface-hover)] file:px-3 file:text-xs file:font-semibold file:text-[var(--user-text)] hover:file:opacity-90"
                      />
                      <p className="mt-1.5 text-xs text-[var(--user-text-subtle)]">JPEG, PNG, WebP, GIF or AVIF · max 10 MB</p>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end border-t border-[var(--user-border)] pt-5">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--user-primary)] px-5 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)] disabled:cursor-wait disabled:opacity-60"
                    >
                      <Save size={16} aria-hidden="true" />
                      {saving ? "Saving…" : "Save profile"}
                    </button>
                  </div>
                </form>

                <aside className="rounded-2xl border border-[var(--user-border)] bg-[var(--user-surface)] p-5 sm:p-6 shadow-sm">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--user-primary)]/10 text-[var(--user-primary)]">
                    <ImagePlus size={20} aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 text-base font-semibold text-[var(--user-text)]">Make it yours</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--user-text-muted)]">Your profile photo and background personalize your account. Your email is unchanged here.</p>
                  <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--user-border)] bg-[var(--user-surface-elevated)] p-3">
                    <UserRound size={18} className="shrink-0 text-[var(--user-primary)]" aria-hidden="true" />
                    <p className="text-xs leading-5 text-[var(--user-text-muted)]">Add a short bio to give your profile a personal touch.</p>
                  </div>
                </aside>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--user-border)] bg-[var(--user-surface)] px-5 py-12 text-center text-sm text-[var(--user-text-muted)]">
                Profile unavailable. Please try again later.
              </div>
            )}
          </div>
        </main>
    </div>
  )
}
