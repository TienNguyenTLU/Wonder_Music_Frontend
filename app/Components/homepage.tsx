"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Bell, Clock3, Compass, Headphones, Mic2, Play, UploadCloud, UserRound } from "lucide-react"
import { toast } from "sonner"
import HomeCategories from "./sections/HomeCategories"
import HomePlaylists from "./sections/HomePlaylists"
import HomeSongs from "./sections/HomeSongs"
import HomeArtists from "./sections/HomeArtists"
import HomeFeaturedPlaylists from "./sections/HomeFeaturedPlaylists"
import HomeAlbums from "./sections/HomeAlbums"
import Player from "./player"
import { http, notificationApi } from "../axios/axios"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import type { AdminBanner, PageResponse, Playlist, Song, Track, UserNotification } from "../types"

type HomepageProps = {
  playlists: Playlist[]
  playlistsLoading: boolean
  playlistsError: string
}

export default function Homepage({ playlists, playlistsLoading, playlistsError }: HomepageProps) {
  const [queue, setQueue] = useState<Track[]>([])
  const [playToken, setPlayToken] = useState(0)
  const [featuredBanners, setFeaturedBanners] = useState<AdminBanner[]>([])
  const [bannerIndex, setBannerIndex] = useState(0)
  const featuredBanner = featuredBanners[bannerIndex] ?? null
  const [notifications, setNotifications] = useState<UserNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [inboxOpen, setInboxOpen] = useState(false)
  const [hasNewNotification, setHasNewNotification] = useState(false)
  const notificationErrorShown = useRef(false)
  const previousUnreadCount = useRef<number | null>(null)
  const newNotificationTimer = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    http.get<PageResponse<AdminBanner>>("/api/banners/active", { params: { page: 0, size: 10 } })
      .then((response) => {
        if (!cancelled) setFeaturedBanners(response.content.filter((banner) => banner.placement === "Homepage · Featured"))
      })
      .catch(() => {
        if (!cancelled) {
          setFeaturedBanners([])
          toast.error("Featured campaign banners could not be loaded.")
        }
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (featuredBanners.length < 2) return
    const timer = window.setInterval(() => {
      setBannerIndex((current) => (current + 1) % featuredBanners.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [featuredBanners.length])

  useEffect(() => {
    let cancelled = false
    let loadingNotifications = false
    const refresh = async () => {
      if (cancelled || loadingNotifications) return
      loadingNotifications = true
      try {
        const [count, inbox] = await Promise.all([
          notificationApi.unreadCount(),
          inboxOpen ? notificationApi.inbox({ page: 0, size: 10 }) : Promise.resolve(null),
        ])
        if (cancelled) return
        if (previousUnreadCount.current !== null && count.count > previousUnreadCount.current) {
          setHasNewNotification(true)
          if (newNotificationTimer.current !== null) window.clearTimeout(newNotificationTimer.current)
          newNotificationTimer.current = window.setTimeout(() => setHasNewNotification(false), 5000)
        }
        previousUnreadCount.current = count.count
        setUnreadCount(count.count)
        if (inbox) {
          setNotifications((current) => {
            const hasSameItems = current.length === inbox.content.length
              && current.every((item, index) => {
                const incoming = inbox.content[index]
                return item.id === incoming.id
                  && item.read === incoming.read
                  && item.title === incoming.title
                  && item.message === incoming.message
                  && item.createdAt === incoming.createdAt
              })
            return hasSameItems ? current : inbox.content
          })
        }
        notificationErrorShown.current = false
      } catch {
        if (!cancelled && !notificationErrorShown.current) {
          toast.error("Your notifications could not be refreshed.")
          notificationErrorShown.current = true
        }
      } finally {
        loadingNotifications = false
      }
    }
    const unsubscribe = subscribeToAdminLiveUpdates("notifications", () => { void refresh() })
    const onVisibilityChange = () => { if (!document.hidden) void refresh() }
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", onVisibilityChange)
    const interval = window.setInterval(() => { if (!document.hidden) void refresh() }, 10000)
    void refresh()
    return () => {
      cancelled = true
      window.clearInterval(interval)
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      unsubscribe()
      if (newNotificationTimer.current !== null) window.clearTimeout(newNotificationTimer.current)
    }
  }, [inboxOpen])

  async function markNotificationRead(notification: UserNotification) {
    if (notification.read) return
    try {
      await notificationApi.markRead(notification.id)
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item))
      setUnreadCount((current) => Math.max(0, current - 1))
    } catch {
      toast.error("Could not mark notification as read.")
    }
  }

  const playSongs = useCallback((songs: Song[], startIndex: number) => {
    const orderedSongs = [...songs.slice(startIndex), ...songs.slice(0, startIndex)]
    const tracks = orderedSongs
      .filter((song) => Boolean(song.fileUrl))
      .map((song) => ({
        songId: song.id,
        src: song.fileUrl ?? "",
        title: song.title || song.songName || "Untitled",
        artist: song.artistName || song.artist?.name || "Unknown artist",
        cover: song.coverUrl || song.songCoverUrl || "/1.jpeg",
      }))

    if (tracks.length === 0) return
    setQueue(tracks)
    setPlayToken((current) => current + 1)
  }, [])

  return (
    <>
      <main className="min-w-0 px-4 pb-40 pt-[92px] sm:px-7 lg:ml-[var(--sidebar-width,272px)] lg:px-10 lg:pb-44 lg:pt-9">
        <div className="mx-auto max-w-[1500px]">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="text-sm font-medium text-[var(--user-primary)]">Your listening room</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                Let the music find you.
              </h1>
            </div>
            <div className="flex items-center gap-2">
            <Link
              href="/home/profile"
              aria-label="Manage your profile"
              title="Profile settings"
              className="grid h-11 w-11 place-items-center rounded-xl border border-white/[0.12] text-white/75 transition hover:border-[var(--user-primary)]/50 hover:text-[var(--user-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]"
            >
              <UserRound size={18} aria-hidden="true" />
            </Link>
            <div className="relative">
              <button type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} aria-expanded={inboxOpen} onClick={() => { setInboxOpen((open) => !open); setHasNewNotification(false) }} className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/[0.12] text-white/80 hover:border-[var(--user-primary)]/50 hover:text-[var(--user-primary)]">
                <Bell size={18} aria-hidden="true" />
                {unreadCount > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-[var(--user-primary)] px-1 text-[10px] font-bold text-black">{unreadCount > 99 ? "99+" : unreadCount}</span>}
              </button>
              {hasNewNotification && <span role="status" className="absolute right-0 top-full z-20 mt-2 whitespace-nowrap rounded-md bg-[var(--user-primary)] px-2.5 py-1.5 text-xs font-semibold text-black shadow-lg">New notification</span>}
              {inboxOpen && <section aria-label="Notifications" className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-[var(--user-surface)] text-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><h2 className="text-sm font-semibold">Notifications</h2><span className="text-xs text-white/50">{unreadCount} unread</span></div>
                <ul className="max-h-80 divide-y divide-white/10 overflow-y-auto">{notifications.map((notification) => <li key={notification.id}>
                  <button type="button" onClick={() => markNotificationRead(notification)} className={`w-full px-4 py-3 text-left hover:bg-white/5 ${notification.read ? "opacity-65" : ""}`}>
                    <span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">{notification.title}</span>{!notification.read && <span className="h-2 w-2 rounded-full bg-[var(--user-primary)]" aria-label="Unread" />}</span>
                    <span className="mt-1 block text-xs leading-5 text-white/70">{notification.message}</span>
                    <span className="mt-1 block text-[11px] text-white/45">{new Date(notification.createdAt).toLocaleString()}</span>
                  </button>
                </li>)}</ul>
                {notifications.length === 0 && <p className="px-4 py-8 text-center text-sm text-white/55">You’re all caught up.</p>}
              </section>}
            </div>
            <Link
              href="/home/upload"
              prefetch
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/[0.12] px-4 text-sm font-semibold text-white/75 transition hover:border-[var(--user-primary)]/50 hover:text-[var(--user-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]"
            >
              <UploadCloud size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Upload a track</span>
              <span className="sm:hidden">Upload</span>
            </Link>
            </div>
          </header>

          <section className="relative isolate mb-12 min-h-[420px] overflow-hidden rounded-[28px] border border-white/[0.08] bg-[var(--user-surface)] sm:min-h-[450px] lg:mb-16 lg:min-h-[470px]">
            <div className="absolute inset-0 -z-10">
              {featuredBanner?.imageUrl
                ? <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: `url("${featuredBanner.imageUrl}")`, backgroundSize: featuredBanner.imageFit || "cover", backgroundPosition: featuredBanner.imagePosition || "center", backgroundRepeat: "no-repeat" }} />
                : <Image src="/track1.jpg" alt="" fill priority sizes="(max-width: 1024px) 100vw, 75vw" className="object-cover object-[center_34%] opacity-70" />}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b0908] via-[#0b0908]/90 via-45% to-[#0b0908]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0908]/85 via-transparent to-[#0b0908]/10" />
            </div>

            <div className="relative flex min-h-[420px] items-end px-6 py-8 sm:min-h-[450px] sm:px-10 sm:py-10 lg:min-h-[470px] lg:items-center lg:px-14">
              <div className="max-w-[620px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--user-primary)]/35 bg-[#160e0b]/75 px-3 py-1.5 text-xs font-semibold text-[var(--user-primary)] backdrop-blur">
                  <Headphones size={14} aria-hidden="true" />
                  {featuredBanner?.eyebrow || (featuredBanner ? "Featured campaign" : "A little discovery goes a long way")}
                </div>
                <h2 className="mt-5 max-w-[560px] text-[clamp(2.5rem,7vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-white">
                  {featuredBanner?.title || <>Find your next <span className="text-[var(--user-primary)]">repeat.</span></>}
                </h2>
                <p className="mt-5 max-w-[440px] text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
                  {featuredBanner?.description || (featuredBanner ? "Discover this featured campaign from Wonder Music." : "Fresh sounds, familiar favorites, and playlists that feel like yours. Start wherever the mood takes you.")}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={featuredBanner?.targetUrl || "/home/music/featured"}
                    prefetch
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--user-primary)] px-5 text-sm font-bold text-[#190d08] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    {featuredBanner ? (featuredBanner.buttonLabel || "Explore campaign") : "Explore featured music"}
                  </Link>
                  <Link
                    href="/home/artists"
                    prefetch
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/20 px-5 text-sm font-semibold text-white transition hover:border-[var(--user-primary)]/50 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]"
                  >
                    Meet the artists
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="absolute bottom-8 right-8 hidden items-end gap-1.5 opacity-75 lg:flex" aria-hidden="true">
                {[22, 38, 28, 54, 35, 68, 42, 84, 48, 62, 33, 72, 43, 58, 25, 45, 31].map((height, index) => (
                  <span
                    key={index}
                    className="w-1.5 rounded-full bg-[var(--user-primary)]/90"
                    style={{ height }}
                  />
                ))}
              </div>
              {featuredBanners.length > 1 && <div className="absolute bottom-4 left-6 flex items-center gap-2 sm:left-10 lg:left-14">
                <button type="button" aria-label="Previous featured campaign" onClick={() => setBannerIndex((current) => (current - 1 + featuredBanners.length) % featuredBanners.length)} className="grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/30 text-white"><ArrowLeft size={14} /></button>
                {featuredBanners.map((banner, index) => <button key={banner.id} type="button" aria-label={`Show featured campaign ${index + 1}`} aria-current={index === bannerIndex} onClick={() => setBannerIndex(index)} className={`h-2 rounded-full ${index === bannerIndex ? "w-6 bg-[var(--user-primary)]" : "w-2 bg-white/50"}`} />)}
                <button type="button" aria-label="Next featured campaign" onClick={() => setBannerIndex((current) => (current + 1) % featuredBanners.length)} className="grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/30 text-white"><ArrowRight size={14} /></button>
              </div>}
            </div>
          </section>

          <section aria-labelledby="home-explore-heading" className="mb-12">
            <div className="mb-4">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#ff815c]">A good next step</p>
              <h2 id="home-explore-heading" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">Explore Wonder Music</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { href: "/home/music/newest", label: "New releases", detail: "Hear the latest uploads", icon: Clock3 },
                { href: "/home/genres", label: "Browse genres", detail: "Find a sound for your mood", icon: Compass },
                { href: "/home/artists", label: "Meet artists", detail: "Discover the people behind the music", icon: Mic2 },
              ].map(({ href, label, detail, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  prefetch
                  className="group flex min-h-24 items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition hover:border-[var(--user-primary)]/35 hover:bg-white/[0.055] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--user-primary)]"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--user-primary)]/10 text-[var(--user-primary)]">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-white">{label}</span>
                    <span className="mt-1 block text-xs text-white/50">{detail}</span>
                  </span>
                  <ArrowRight className="ml-auto shrink-0 text-white/35 transition group-hover:translate-x-0.5 group-hover:text-[var(--user-primary)]" size={17} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>

          <div className="space-y-12 sm:space-y-14 lg:space-y-16">
            <HomeSongs onPlay={playSongs} />
            <HomeCategories />
            <HomeAlbums />
            <HomeFeaturedPlaylists />
            <HomeArtists />
            <HomePlaylists
              playlists={playlists}
              loading={playlistsLoading}
              error={playlistsError}
            />
          </div>
        </div>
      </main>
      <Player key={playToken} queue={queue} autoPlay={queue.length > 0} offsetLeft="var(--sidebar-width)" />
    </>
  )
}
