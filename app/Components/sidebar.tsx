"use client"

import Link from "next/link"
import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  Disc3,
  Home,
  LayoutDashboard,
  LogOut,
  Mic2,
  Music2,
  Plus,
  UploadCloud,
} from "lucide-react"
import AddPlaylistModal from "./AddPlaylistModal"
import { http, userApi } from "../axios/axios"
import { hasAdminRole } from "../lib/auth"
import type { Playlist } from "../types"

type SidebarProps = {
  displayName?: string
  avatarUrl?: string
  profileError?: string
  playlists?: Playlist[]
  playlistsError?: string
  onPlaylistsChange?: () => void
  isAdmin?: boolean
  adminMode?: boolean
}

const navigation = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/home/music", label: "Music", icon: Music2 },
  { href: "/home/artists", label: "Artists", icon: Mic2 },
  { href: "/home/upload", label: "Upload", icon: UploadCloud },
]

const adminNavigation = { href: "/admin", label: "Admin", icon: LayoutDashboard }

const quotes = [
  "Music speaks what cannot be expressed.",
  "Where words fail, music speaks.",
  "Feel the rhythm, live the moment.",
  "Playlist of memories, soundtrack of life.",
  "Turn up the volume on your story.",
]

export default function Sidebar({
  displayName,
  avatarUrl,
  profileError = "",
  playlists: sharedPlaylists,
  playlistsError = "",
  onPlaylistsChange,
  isAdmin,
  adminMode = false,
}: SidebarProps) {
  const [fallbackName, setFallbackName] = useState("Wonder User")
  const [fallbackAvatar, setFallbackAvatar] = useState("/a1.jpeg")
  const [openAdd, setOpenAdd] = useState(false)
  const [fallbackPlaylists, setFallbackPlaylists] = useState<Playlist[]>([])
  const [fallbackPlaylistsError, setFallbackPlaylistsError] = useState("")
  const [fallbackIsAdmin, setFallbackIsAdmin] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const quote = quotes[pathname.length % quotes.length]
  const name = displayName ?? fallbackName
  const avatar = avatarUrl ?? fallbackAvatar
  const playlists = sharedPlaylists ?? fallbackPlaylists
  const showAdminNavigation = isAdmin ?? fallbackIsAdmin
  const visibleNavigation = showAdminNavigation
    ? [...navigation, adminNavigation]
    : navigation
  const activePlaylistsError = sharedPlaylists === undefined ? fallbackPlaylistsError : playlistsError

  const loadPlaylists = useCallback(() => {
    http.get<Playlist[]>("/api/playlists/me")
      .then((data) => {
        setFallbackPlaylists(Array.isArray(data) ? data : [])
        setFallbackPlaylistsError("")
      })
      .catch(() => setFallbackPlaylistsError("Your playlists could not be loaded."))
  }, [])

  useEffect(() => {
    if (displayName !== undefined && avatarUrl !== undefined) return
    userApi.me()
      .then((data) => {
        if (data?.displayname) setFallbackName(data.displayname)
        if (data?.avatarUrl) setFallbackAvatar(data.avatarUrl)
        setFallbackIsAdmin(hasAdminRole(data?.roles))
      })
      .catch(() => {})
  }, [displayName, avatarUrl])

  useEffect(() => {
    if (adminMode || sharedPlaylists !== undefined) return
    loadPlaylists()
  }, [adminMode, loadPlaylists, sharedPlaylists])

  function logout() {
    localStorage.removeItem("accessToken")
    router.push("/login")
  }

  return (
    <aside className="fixed inset-x-0 top-0 z-40 flex h-[68px] items-center justify-between border-b border-white/[0.08] bg-[#0b0908]/95 px-3 backdrop-blur-xl sm:px-5 lg:inset-y-0 lg:left-0 lg:right-auto lg:h-screen lg:w-[var(--sidebar-width,272px)] lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
      <Link href="/home" prefetch className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f16b42]">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f16b42] text-[#190d08]">
          <Disc3 size={21} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <span className="text-[15px] font-bold tracking-tight text-white">
          wonder<span className="text-[#ff815c]">music</span>
        </span>
      </Link>

      <nav className="flex items-center gap-0.5 sm:gap-1 lg:flex-col lg:items-stretch lg:gap-1" aria-label="Main navigation">
        {visibleNavigation.map(({ href, label, icon: Icon }) => {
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
              className={`flex h-10 items-center justify-center gap-3 rounded-xl px-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f16b42] sm:px-3 lg:h-11 lg:justify-start lg:px-3.5 ${
                active
                  ? "bg-[#f16b42] text-[#190d08]"
                  : "text-white/60 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="hidden items-center gap-3 border-t border-white/[0.08] pt-6 lg:flex">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white/10">
          <Image src={avatar} alt="" fill sizes="44px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{name}</p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/45">{quote}</p>
          {profileError && <p role="status" className="mt-1 text-xs text-orange-300">{profileError}</p>}
        </div>
      </div>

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
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Your library</h2>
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
            className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.12] text-sm font-semibold text-white/75 transition hover:border-[#f16b42]/50 hover:text-[#ff815c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"
          >
            <Plus size={17} aria-hidden="true" />
            Create playlist
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={logout}
        aria-label="Log out"
        title="Log out"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42] lg:mt-auto lg:h-11 lg:w-full lg:justify-start lg:gap-3 lg:px-3.5"
      >
        <LogOut size={18} aria-hidden="true" />
        <span className="hidden text-sm font-medium lg:inline">Log out</span>
      </button>

      {!adminMode && (
        <AddPlaylistModal
          open={openAdd}
          onOpenChange={setOpenAdd}
          onCreated={onPlaylistsChange ?? loadPlaylists}
        />
      )}
    </aside>
  )
}
