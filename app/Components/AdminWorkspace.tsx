"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  Bell,
  ChevronRight,
  Disc3,
  Flag,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  UserRoundCheck,
  type LucideIcon,
} from "lucide-react"
import { userApi } from "../axios/axios"
import { hasAdminRole } from "../lib/auth"
import { getErrorMessage } from "../lib/errors"
import type { UserProfile } from "../types"
import AdminManagementPages from "./AdminManagementPages"

type AccessState = "checking" | "allowed" | "denied" | "error"
type SectionKey = "overview" | "users" | "moderation" | "banners" | "settings" | "notifications" | "reports" | "analytics"

const navigation: { key: SectionKey; href: string; label: string; icon: LucideIcon; group: string; badge?: string }[] = [
  { key: "overview", href: "/admin", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { key: "users", href: "/admin/users", label: "User management", icon: Users, group: "People", badge: "3" },
  { key: "moderation", href: "/admin/moderation", label: "Content moderation", icon: ShieldCheck, group: "Content", badge: "12" },
  { key: "banners", href: "/admin/banners", label: "Banner management", icon: ImageIcon, group: "Content" },
  { key: "settings", href: "/admin/settings", label: "Web configuration", icon: SlidersHorizontal, group: "Platform" },
  { key: "notifications", href: "/admin/notifications", label: "Notifications", icon: Bell, group: "Platform" },
  { key: "reports", href: "/admin/reports", label: "Reports", icon: Flag, group: "Insights", badge: "2" },
  { key: "analytics", href: "/admin/analytics", label: "Statistics", icon: BarChart3, group: "Insights" },
]

const overviewStats = [
  { label: "Registered users", value: "18,420", change: "+8.2%", note: "vs previous month", color: "bg-blue-50 text-blue-700" },
  { label: "Uploads this month", value: "1,284", change: "+12.4%", note: "tracks and releases", color: "bg-[#fff0ea] text-[#c55332]" },
  { label: "Listening plays", value: "2.41m", change: "+21.7%", note: "across the platform", color: "bg-emerald-50 text-emerald-700" },
  { label: "Needs review", value: "32", change: "12 urgent", note: "content and artist requests", color: "bg-amber-50 text-amber-800" },
]

const activity = [
  { title: "New artist application", detail: "Luna Park requested artist access", time: "12 min ago", dot: "bg-[#e9633b]" },
  { title: "Content awaiting review", detail: "Glasshouse · submitted by Luna Park", time: "28 min ago", dot: "bg-amber-500" },
  { title: "Banner scheduled", detail: "Fresh tracks this week · Homepage", time: "1 hour ago", dot: "bg-blue-500" },
  { title: "Report received", detail: "Copyright concern · Glasshouse", time: "2 hours ago", dot: "bg-rose-500" },
]

function AdminNavigation({ mobile = false, activeKey }: { mobile?: boolean; activeKey: SectionKey }) {
  const groups = [...new Set(navigation.map((item) => item.group))]

  if (mobile) {
    return (
      <nav aria-label="Admin navigation" className="flex min-w-max items-center gap-1 px-3 py-2">
        {navigation.map(({ key, href, label, icon: Icon }) => (
          <Link
            key={key}
            href={href}
            aria-current={activeKey === key ? "page" : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef6b45] ${activeKey === key ? "bg-[#fff0ea] text-[#c74d2a]" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    )
  }

  return (
    <nav aria-label="Admin navigation" className="space-y-5">
      {groups.map((group) => (
        <div key={group}>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">{group}</p>
          <div className="space-y-1">
            {navigation.filter((item) => item.group === group).map(({ key, href, label, icon: Icon, badge }) => (
              <Link
                key={key}
                href={href}
                aria-current={activeKey === key ? "page" : undefined}
                className={`group flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff916f] ${activeKey === key ? "bg-white/[0.09] text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-white"}`}
              >
                <Icon className={`h-[17px] w-[17px] shrink-0 ${activeKey === key ? "text-[#ff916f]" : "text-slate-500 group-hover:text-slate-300"}`} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {badge && <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${activeKey === key ? "bg-white/10 text-white" : "bg-white/[0.06] text-slate-400"}`}>{badge}</span>}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}

function OverviewPage() {
  const groups = [
    { key: "users" as const, title: "Users & artists", description: "Manage accounts and review artist requests.", icon: Users, meta: "3 applications waiting", tone: "text-blue-700 bg-blue-50" },
    { key: "moderation" as const, title: "Content moderation", description: "Review music, artwork, and artist profiles.", icon: ShieldCheck, meta: "12 items in queue", tone: "text-amber-800 bg-amber-50" },
    { key: "banners" as const, title: "Campaign banners", description: "Update landing page and homepage promotions.", icon: ImageIcon, meta: "2 banners active", tone: "text-violet-700 bg-violet-50" },
    { key: "settings" as const, title: "Web configuration", description: "Manage languages and shared theme colors.", icon: SlidersHorizontal, meta: "2 published languages", tone: "text-emerald-700 bg-emerald-50" },
    { key: "notifications" as const, title: "Notifications", description: "Compose platform announcements.", icon: Bell, meta: "Recent messages", tone: "text-sky-700 bg-sky-50" },
    { key: "reports" as const, title: "Reports", description: "Triage community reports and track outcomes.", icon: Flag, meta: "2 open reports", tone: "text-rose-700 bg-rose-50" },
  ]

  return (
    <>
      <header className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Administration / Workspace</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[30px]">Platform overview</h1>
          <p className="mt-1.5 text-sm text-slate-600">Monitor key activity and jump into a management workspace.</p>
        </div>
        <Link href="/admin/analytics" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef6b45]">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          View statistics
        </Link>
      </header>

      <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
        <p><span className="font-semibold">UI preview.</span> Dashboard figures and activity below are sample data; management actions are not connected to the backend.</p>
      </div>

      <section aria-label="Platform statistics" className="mb-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {overviewStats.map((stat) => (
          <article key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-600">{stat.label}</p>
              <span className={`rounded-md px-2 py-1 text-[11px] font-semibold ${stat.color}`}>{stat.change}</span>
            </div>
            <p className="mt-4 text-[30px] font-semibold leading-none tracking-tight text-slate-950">{stat.value}</p>
            <p className="mt-2 text-xs text-slate-500">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="mb-6">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div><h2 className="text-base font-semibold text-slate-950">Management workspaces</h2><p className="mt-1 text-xs text-slate-500">Choose a section to manage platform operations.</p></div>
          <span className="hidden text-xs text-slate-500 sm:block">6 workspaces</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map(({ key, title, description, icon: Icon, meta, tone }) => (
            <Link key={key} href={`/admin/${key}`} className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef6b45]">
              <div className="flex items-start justify-between gap-3"><span className={`grid h-10 w-10 place-items-center rounded-lg ${tone}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span><ChevronRight className="mt-1 h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{description}</p>
              <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">{meta}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 className="text-sm font-semibold text-slate-900">Weekly activity</h2><p className="mt-1 text-xs text-slate-500">Uploads and listening activity · sample trend</p></div><Link href="/admin/analytics" className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]">Details<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></div>
          <div className="px-5 py-5">
            <div role="img" aria-label="Sample weekly activity chart showing uploads and listens" className="flex h-40 items-end gap-3 border-b border-l border-slate-200 px-2 pb-2 sm:gap-5">
              {[["M", 43, 62], ["T", 60, 49], ["W", 50, 74], ["T", 72, 57], ["F", 58, 84], ["S", 82, 67], ["S", 68, 91]].map(([day, uploads, plays], index) => (
                <div key={`${day}-${index}`} className="flex h-full flex-1 items-end justify-center gap-1.5">
                  <span className="w-2.5 rounded-t bg-[#e9633b]/75 sm:w-4" style={{ height: `${uploads}%` }} title={`${day}: ${uploads} relative uploads`} />
                  <span className="w-2.5 rounded-t bg-slate-300 sm:w-4" style={{ height: `${plays}%` }} title={`${day}: ${plays} relative listens`} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between pl-2 text-[10px] text-slate-500"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
            <div className="mt-4 flex gap-4 text-xs text-slate-600"><span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-[#e9633b]" aria-hidden="true" />Uploads</span><span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-slate-300" aria-hidden="true" />Listening</span></div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4"><h2 className="text-sm font-semibold text-slate-900">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Latest events · sample feed</p></div>
          <ol className="divide-y divide-slate-100 px-5">
            {activity.map((item) => <li key={item.title} className="flex gap-3 py-4"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dot}`} /><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{item.title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{item.detail}</p></div><time className="shrink-0 pt-0.5 text-[10px] text-slate-400">{item.time}</time></li>)}
          </ol>
        </section>
      </div>
    </>
  )
}

export default function AdminWorkspace() {
  const pathname = usePathname()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile>({})
  const [access, setAccess] = useState<AccessState>("checking")
  const [accessError, setAccessError] = useState("")
  const [accessAttempt, setAccessAttempt] = useState(0)
  const routeSegment = pathname.split("/")[2]
  const activeSection = navigation.find((item) => item.key === routeSegment)?.key ?? "overview"

  useEffect(() => {
    let cancelled = false
    userApi.me()
      .then((currentProfile) => {
        if (cancelled) return
        setProfile(currentProfile ?? {})
        if (!Array.isArray(currentProfile?.roles)) {
          setAccessError("The backend did not return account roles. Restart the backend and try again.")
          setAccess("error")
        } else if (hasAdminRole(currentProfile.roles)) {
          setAccess("allowed")
        } else {
          setAccess("denied")
          router.replace("/home")
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setAccessError(getErrorMessage(error, "Could not verify administrator access."))
        setAccess("error")
      })

    return () => { cancelled = true }
  }, [accessAttempt, router])

  function logout() {
    localStorage.removeItem("accessToken")
    router.replace("/login")
  }

  if (access !== "allowed") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-6 text-center text-slate-900">
        <div className="max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#fff0ea] text-[#d65732]">
            {access === "checking" || access === "denied" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          </span>
          <h1 className="mt-4 text-lg font-semibold">{access === "error" ? "Admin access could not be verified" : "Checking admin access"}</h1>
          {accessError && <p role="alert" className="mt-2 text-sm leading-6 text-slate-600">{accessError}</p>}
          {access === "error" && <button type="button" onClick={() => { setAccess("checking"); setAccessError(""); setAccessAttempt((attempt) => attempt + 1) }} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><ShieldCheck className="h-4 w-4" aria-hidden="true" />Try again</button>}
        </div>
      </div>
    )
  }

  const initials = profile.displayname?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "WA"

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#172033]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col overflow-y-auto bg-[#111827] px-4 py-5 text-white lg:flex">
        <Link href="/admin" className="flex min-h-12 items-center gap-3 rounded-lg px-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff916f]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ef6b45] text-[#24130e]"><Disc3 className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" /></span>
          <span className="text-[15px] font-bold tracking-tight">wonder<span className="text-[#ff916f]">music</span></span>
        </Link>

        <div className="mt-7 rounded-xl border border-white/[0.09] bg-white/[0.04] px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Workspace</p>
          <div className="mt-2 flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#ef6b45]/15 text-[#ff916f]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /></span><span className="text-sm font-medium text-slate-100">Administration</span></div>
        </div>

        <div className="mt-7 flex-1"><AdminNavigation activeKey={activeSection} /></div>

        <div className="mt-5 border-t border-white/[0.08] pt-4">
          <div className="flex items-center gap-3 px-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#283247] text-xs font-semibold text-slate-200">{initials}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-100">{profile.displayname || "Wonder Admin"}</span><span className="mt-0.5 block text-xs text-slate-500">Administrator</span></span>
            <button type="button" onClick={logout} aria-label="Sign out" title="Sign out" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff916f]"><LogOut className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
      </aside>

      <div className="fixed inset-x-0 top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef6b45]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#ef6b45] text-[#24130e]"><Disc3 className="h-[18px] w-[18px]" aria-hidden="true" /></span>
            <span className="text-sm font-bold tracking-tight text-slate-900">wonder<span className="text-[#d65732]">music</span><span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Admin</span></span>
          </Link>
          <button type="button" onClick={logout} aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><LogOut className="h-[18px] w-[18px]" aria-hidden="true" /></button>
        </div>
        <div className="overflow-x-auto border-t border-slate-100"><AdminNavigation mobile activeKey={activeSection} /></div>
      </div>

      <main className="min-h-screen px-4 pb-12 pt-[126px] sm:px-6 lg:ml-[264px] lg:px-9 lg:pt-8 xl:px-12">
        <div className="mx-auto max-w-[1480px]">
          {activeSection === "overview"
            ? <OverviewPage />
            : <AdminManagementPages section={activeSection} />}
          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
            <span>Wonder Music Administration</span>
            <span className="inline-flex items-center gap-1.5"><UserRoundCheck className="h-3.5 w-3.5" aria-hidden="true" />Signed in as {profile.displayname || "Administrator"}</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
