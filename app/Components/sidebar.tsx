"use client"

import Link from "next/link"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  Home,
  LogOut,
  Mic2,
  Music2,
  Plus,
  Clock3,
  Compass,
  Settings,
  UploadCloud,
  UserRound,
  ListMusic,
  Disc3,
  Sparkles,
  MoreHorizontal,
} from "lucide-react"
import AddPlaylistModal from "./AddPlaylistModal"
import BrandLogo from "./BrandLogo"
import { http, userApi } from "../axios/axios"
import { publishAdminLiveUpdate } from "../lib/adminLiveUpdates"
import type { PageResponse, Playlist } from "../types"

type SidebarProps = {
  displayName?: string
  avatarUrl?: string
  profileError?: string
  playlists?: Playlist[]
  playlistsError?: string
  onPlaylistsChange?: () => void
  adminMode?: boolean
}

const navigation = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/home/music", label: "Music", icon: Music2 },
  { href: "/home/artists", label: "Artists", icon: Mic2 },
  { href: "/home/upload", label: "Upload", icon: UploadCloud },
]

const browseNavigation = [
  { href: "/home/genres", label: "Genres", icon: Compass },
  { href: "/home/music/newest", label: "New releases", icon: Clock3 },
  { href: "/home/music/trending", label: "Trending", icon: Sparkles },
  { href: "/home/albums", label: "Albums", icon: Disc3 },
  { href: "/home/playlists", label: "Playlists", icon: ListMusic },
]

export default function Sidebar({
  displayName,
  avatarUrl,
  profileError = "",
  playlists: sharedPlaylists,
  playlistsError = "",
  onPlaylistsChange,
  adminMode = false,
}: SidebarProps) {
  const [fallbackName, setFallbackName] = useState("Wonder User")
  const [fallbackAvatar, setFallbackAvatar] = useState("/avatar-default.svg")
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [openAdd, setOpenAdd] = useState(false)
  const [mobileBrowseOpen, setMobileBrowseOpen] = useState(false)
  const [fallbackPlaylists, setFallbackPlaylists] = useState<Playlist[]>([])
  const [fallbackPlaylistsError, setFallbackPlaylistsError] = useState("")
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const profileMenuButtonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const name = displayName ?? fallbackName
  const avatar = avatarUrl ?? fallbackAvatar
  const playlists = sharedPlaylists ?? fallbackPlaylists
  const activePlaylistsError = sharedPlaylists === undefined ? fallbackPlaylistsError : playlistsError

  const loadPlaylists = useCallback(() => {
    http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } })
      .then((data) => {
        setFallbackPlaylists(data.content)
        setFallbackPlaylistsError("")
      })
      .catch(() => setFallbackPlaylistsError("Your playlists could not be loaded."))
  }, [])

  const refreshPlaylists = useCallback(() => {
    loadPlaylists()
    publishAdminLiveUpdate("playlists")
  }, [loadPlaylists])

  useEffect(() => {
    if (displayName !== undefined && avatarUrl !== undefined) return
    userApi.me()
      .then((data) => {
        if (data?.displayname) setFallbackName(data.displayname)
        if (data?.avatarUrl) setFallbackAvatar(data.avatarUrl)
      })
      .catch(() => {})
  }, [displayName, avatarUrl])

  useEffect(() => {
    if (!profileMenuOpen) return
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) setProfileMenuOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setProfileMenuOpen(false)
      profileMenuButtonRef.current?.focus()
    }
    document.addEventListener("pointerdown", closeOnOutsideClick)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [profileMenuOpen])

  useEffect(() => {
    if (adminMode || sharedPlaylists !== undefined) return
    loadPlaylists()
  }, [adminMode, loadPlaylists, sharedPlaylists])

  function logout() {
    localStorage.removeItem("accessToken")
    router.replace("/login")
  }

  return (
    <aside className="fixed inset-x-0 top-0 z-40 flex h-[68px] items-center justify-between border-b border-white/[0.08] bg-[#090909]/95 px-3 backdrop-blur-xl sm:px-5 lg:inset-y-0 lg:left-0 lg:right-auto lg:h-screen lg:w-[var(--sidebar-width,272px)] lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:border-b-0 lg:border-r lg:border-white/[0.07] lg:px-5 lg:py-7">
      <BrandLogo className="shrink-0" wordmarkClassName="hidden sm:inline" />

      <nav className="flex items-center gap-0.5 sm:gap-1 lg:flex-col lg:items-stretch lg:gap-1" aria-label="Main navigation">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === "/home"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`)

          return (
            <Link
              key={href}
              href={href}
              prefetch
              aria-label={label}
              aria-current={active ? "page" : undefined}
              title={label}
              className={`relative flex h-10 items-center justify-center gap-3 rounded-xl px-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ed760] sm:px-3 lg:h-11 lg:justify-start lg:px-3.5 ${
                active
                  ? "bg-white/[0.09] text-white before:absolute before:left-0 before:h-6 before:w-[3px] before:rounded-r before:bg-[#1ed760]"
                  : "text-white/55 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          )
        })}
      </nav>

      {!adminMode && <div className="relative lg:hidden">
        <button type="button" aria-label="More music pages" aria-expanded={mobileBrowseOpen} onClick={() => setMobileBrowseOpen((open) => !open)} className={`grid h-10 w-10 place-items-center rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--wm-brand)] ${mobileBrowseOpen ? "bg-white/[0.08] text-[var(--wm-brand)]" : "text-white/60 hover:bg-white/[0.06] hover:text-white"}`}>
          <MoreHorizontal size={20} aria-hidden="true" />
        </button>
        {mobileBrowseOpen && <nav aria-label="More music pages" className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-56 rounded-2xl border border-white/10 bg-[#111414] p-1.5 shadow-2xl">
          {browseNavigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMobileBrowseOpen(false)} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/70 transition hover:bg-white/[0.06] hover:text-[var(--wm-brand)]">
            <Icon size={17} aria-hidden="true" />{label}
          </Link>)}
        </nav>}
      </div>}

      {!adminMode && (
        <nav className="hidden lg:flex lg:flex-col lg:gap-1" aria-label="Browse music">
          <h2 className="mb-1 px-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Discover</h2>
          {browseNavigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <Link
                key={href}
                href={href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1ed760] ${
                  active ? "bg-white/[0.08] text-[#1ed760]" : "text-white/50 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </Link>
            )
          })}
        </nav>
      )}

      {adminMode ? (
        <div className="hidden min-h-0 flex-1 flex-col gap-2 lg:flex">
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Admin tools</h2>
          <Link
            href="/admin#recent-music"
            className="rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
          >
            Recent music
          </Link>
          <Link
            href="/admin#artist-management"
            className="rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
          >
            Add an artist
          </Link>
          <Link
            href="/home/artists"
            className="rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
          >
            Browse artists
          </Link>
        </div>
      ) : (
        <div className="hidden min-h-0 flex-1 flex-col lg:flex">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Your library</h2>
            <button
              type="button"
              onClick={() => setOpenAdd(true)}
              aria-label="Create a playlist"
              className="grid h-9 w-9 place-items-center rounded-lg text-white/55 transition hover:bg-white/[0.07] hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          {activePlaylistsError && <p role="status" className="mb-2 px-2.5 text-xs text-orange-300">{activePlaylistsError}</p>}
          <ul className="min-h-0 space-y-1 overflow-y-auto">
            {playlists.map((playlist, index) => {
              const href = `/home/playlist?id=${encodeURIComponent(String(playlist.id ?? ""))}`
              const active = pathname.startsWith("/home/playlist")

              return (
                <li key={playlist.id ?? index}>
                  <Link
                    href={href}
                    prefetch={false}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors ${
                      active ? "bg-white/[0.08] text-white" : "text-white/55 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white/[0.08]">
                      <Image
                        src={playlist.coverUrl || playlist.imageUrl || "/1.jpeg"}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </span>
                    <span className="truncate text-sm">{playlist.name || playlist.title || "Untitled playlist"}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {playlists.length === 0 && (
            <p className="px-2.5 py-3 text-xs leading-5 text-white/40">Your playlists will show up here.</p>
          )}
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.12] text-sm font-semibold text-white/65 transition hover:border-[#1ed760]/45 hover:text-[#1ed760] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1ed760]"
          >
            <Plus size={17} aria-hidden="true" />
            Create playlist
          </button>
        </div>
      )}

      <div ref={profileMenuRef} className="relative z-50 shrink-0 lg:mt-auto">
        <button
          ref={profileMenuButtonRef}
          type="button"
          aria-label={`Account menu for ${name}`}
          aria-haspopup="true"
          aria-expanded={profileMenuOpen}
          aria-controls="user-account-menu"
          onClick={() => setProfileMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-left transition hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42] lg:h-auto lg:w-full lg:justify-start lg:gap-3 lg:rounded-xl lg:border-t lg:border-white/[0.08] lg:pt-6"
        >
          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10 lg:h-11 lg:w-11">
            <Image src={avatar} alt="" fill sizes="44px" className="object-cover" />
          </span>
          <span className="hidden min-w-0 lg:block">
            <span className="block truncate text-sm font-semibold text-white">{name}</span>
            <span className="mt-1 flex items-center gap-1 text-xs text-white/45">
              <UserRound size={12} aria-hidden="true" />
              Account
            </span>
            {profileError && <span role="status" className="mt-1 block text-xs text-orange-300">{profileError}</span>}
          </span>
          <ChevronDown size={16} className="ml-auto hidden shrink-0 text-white/45 lg:block" aria-hidden="true" />
        </button>
        {profileMenuOpen && (
          <nav
            id="user-account-menu"
            aria-label="Account menu"
            className="absolute right-0 top-[calc(100%+0.5rem)] w-56 rounded-xl border border-white/10 bg-[#17120f] p-1.5 shadow-2xl lg:bottom-[calc(100%+0.5rem)] lg:top-auto"
          >
            <Link
              href="/home/settings"
              onClick={() => setProfileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-white/75 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
            >
              <Settings size={17} aria-hidden="true" />
              Settings
            </Link>
            <Link
              href="/home/profile"
              onClick={() => setProfileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-white/75 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
            >
              <UserRound size={17} aria-hidden="true" />
              Profile Settings
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/75 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
            >
              <LogOut size={17} aria-hidden="true" />
              Logout
            </button>
          </nav>
        )}
      </div>

      {!adminMode && (
        <AddPlaylistModal
          open={openAdd}
          onOpenChange={setOpenAdd}
          onCreated={onPlaylistsChange ?? refreshPlaylists}
        />
      )}
    </aside>
  )
}
