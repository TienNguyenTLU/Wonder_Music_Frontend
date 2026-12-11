"use client"

import { useCallback, useEffect, useState, type ButtonHTMLAttributes, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react"
import Image from "next/image"
import {
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  Eye,
  Flag,
  Image as ImageIcon,
  Languages,
  Megaphone,
  Music2,
  Palette,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { adminApi } from "../axios/axios"
import { getErrorMessage } from "../lib/errors"
import { publishAdminLiveUpdate } from "../lib/adminLiveUpdates"
import MediaImageLibrary from "./MediaImageLibrary"
import type { AdminBanner, AdminDashboard, AdminUser, ArtistRequest, Genre, NotificationCampaign, PageResponse, SiteLanguage, SongReport, SongReview, ThemeColor } from "../types"

type AdminSection = "users" | "moderation" | "banners" | "genres" | "media" | "settings" | "notifications" | "reports" | "analytics" | "logs"
type ButtonVariant = "primary" | "secondary" | "danger" | "quiet"

function ActionButton({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary: "border-transparent bg-[#e9633b] text-white hover:bg-[#d95732]",
    secondary: "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "border-rose-200 bg-white text-rose-700 hover:bg-rose-50",
    quiet: "border-transparent bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950",
  }

  return (
    <button
      {...props}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef6b45] disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    />
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">Administration / {eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[30px]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </header>
  )
}

function StatusTag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" }) {
  const styles = {
    neutral: "bg-slate-100 text-slate-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-800",
    red: "bg-rose-50 text-rose-700",
    blue: "bg-blue-50 text-blue-700",
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>{children}</span>
}

function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15 ${className}`}
    />
  )
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className="relative block w-full sm:max-w-[280px]">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <TextInput value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="pl-9" />
    </label>
  )
}

function UsersPage() {
  const [tab, setTab] = useState<"users" | "artists">("users")
  const [users, setUsers] = useState<PageResponse<AdminUser>>({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 })
  const [applications, setApplications] = useState<ArtistRequest[]>([])
  const [applicationStatus, setApplicationStatus] = useState<"PENDING" | "APPROVED" | "DECLINED" | "ALL">("PENDING")
  const [query, setQuery] = useState("")
  const [role, setRole] = useState("All")
  const [sort, setSort] = useState<"name" | "created">("name")
  const [direction, setDirection] = useState<"asc" | "desc">("asc")
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [declineId, setDeclineId] = useState<number | null>(null)
  const [declineReason, setDeclineReason] = useState("")

  useEffect(() => {
    let cancelled = false
    adminApi.users({ page, size: 10, sort, direction, role, query })
      .then((data) => { if (!cancelled) setUsers(data) })
      .catch(() => { if (!cancelled) toast.error("Could not load users") })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [page, sort, direction, role, query])

  useEffect(() => {
    if (tab !== "artists") return
    let cancelled = false
    adminApi.artistRequests(applicationStatus)
      .then((data) => { if (!cancelled) setApplications(data.content) })
      .catch(() => { if (!cancelled) toast.error("Could not load artist requests") })
    return () => { cancelled = true }
  }, [tab, applicationStatus])

  async function openProfile(user: AdminUser) {
    try { setSelectedUser(await adminApi.userProfile(user.id)) }
    catch { toast.error("Could not load user profile") }
  }

  async function decideArtist(id: number, status: "APPROVED" | "DECLINED") {
    try {
      if (status === "APPROVED") await adminApi.approveArtistRequest(id)
      else await adminApi.declineArtistRequest(id, declineReason)
      setApplications((current) => current.filter((application) => application.id !== id))
      setDeclineId(null)
      setDeclineReason("")
      toast.success(status === "APPROVED" ? "Artist request approved" : "Artist request declined")
    } catch { toast.error("Could not update artist request") }
  }

  return (
    <>
      <SectionHeading eyebrow="User management" title="Users & artist applications" description="Manage accounts and review requests to become a verified artist." />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm" role="tablist" aria-label="User management views">
          <button type="button" role="tab" aria-selected={tab === "users"} onClick={() => setTab("users")} className={`min-h-9 rounded-md px-3 text-sm font-semibold ${tab === "users" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Users <span className="ml-1 text-xs opacity-70">{users.totalElements}</span></button>
          <button type="button" role="tab" aria-selected={tab === "artists"} onClick={() => setTab("artists")} className={`min-h-9 rounded-md px-3 text-sm font-semibold ${tab === "artists" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Artist applications</button>
        </div>
        {tab === "users" && <div className="flex flex-wrap gap-2"><SearchBox value={query} onChange={(value) => { setQuery(value); setPage(0) }} placeholder="Search name or email" /><select value={role} onChange={(event) => { setRole(event.target.value); setPage(0) }} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"><option>All</option><option>USER</option><option>ARTIST</option><option>ADMIN</option></select><select value={`${sort}-${direction}`} onChange={(event) => { const [nextSort, nextDirection] = event.target.value.split("-") as ["name" | "created", "asc" | "desc"]; setSort(nextSort); setDirection(nextDirection); setPage(0) }} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"><option value="name-asc">Name A-Z</option><option value="name-desc">Name Z-A</option><option value="created-desc">Newest first</option><option value="created-asc">Oldest first</option></select></div>}
      </div>

      {tab === "users" ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 className="text-sm font-semibold text-slate-900">All users</h2><p className="mt-1 text-xs text-slate-500">{users.totalElements} accounts</p></div><Users className="h-5 w-5 text-slate-400" aria-hidden="true" /></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>
            {users.content.map((user) => (
              <tr key={user.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                <td className="px-5 py-3.5"><p className="text-sm font-semibold text-slate-900">{user.displayname || user.username || "Unnamed user"}</p><p className="mt-0.5 text-xs text-slate-500">{user.email}</p></td>
                <td className="px-4 py-3.5"><div className="flex flex-wrap gap-1">{(user.roles || []).map((item) => <StatusTag key={item} tone={item === "ADMIN" ? "blue" : item === "ARTIST" ? "green" : "neutral"}>{item}</StatusTag>)}</div></td>
                <td className="px-4 py-3.5"><StatusTag tone={user.status === "SUSPENDED" ? "red" : "green"}>{user.status || "ACTIVE"}</StatusTag></td>
                <td className="px-4 py-3.5 text-sm text-slate-600">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}</td>
                <td className="px-5 py-3.5"><div className="flex justify-end"><ActionButton aria-label={`View ${user.displayname || user.username}`} variant="quiet" onClick={() => openProfile(user)}><Eye className="h-4 w-4" aria-hidden="true" />Profile</ActionButton></div></td>
              </tr>
            ))}
            {loading && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">Loading users...</td></tr>}
            {!loading && users.content.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">No users match your filters.</td></tr>}
          </tbody></table></div>
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3"><p className="text-xs text-slate-500">Page {users.number + 1} of {Math.max(users.totalPages, 1)}</p><div className="flex gap-2"><ActionButton disabled={users.number <= 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</ActionButton><ActionButton disabled={users.number + 1 >= users.totalPages} onClick={() => setPage((current) => current + 1)}>Next</ActionButton></div></div>
        </section>
      ) : (
        <>
          <div className="mb-4 flex gap-2">{(["PENDING", "APPROVED", "DECLINED", "ALL"] as const).map((status) => <button key={status} type="button" onClick={() => setApplicationStatus(status)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold ${applicationStatus === status ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{status}</button>)}</div>
          <section className="space-y-3">{applications.map((application) => (
            <article key={application.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div><h2 className="text-sm font-semibold text-slate-900">{application.name || application.displayname}</h2><p className="mt-0.5 text-xs text-slate-500">{application.email}</p>{application.bio && <p className="mt-2 max-w-xl text-xs text-slate-600">{application.bio}</p>}<p className="mt-2 text-xs text-slate-500">Applied {application.createdAt ? new Date(application.createdAt).toLocaleString() : "-"}</p></div>
              <div className="flex flex-wrap items-center gap-2">{application.status === "PENDING" ? <><ActionButton variant="danger" onClick={() => setDeclineId(application.id)}><X className="h-4 w-4" />Decline</ActionButton><ActionButton variant="primary" onClick={() => decideArtist(application.id, "APPROVED")}><Check className="h-4 w-4" />Approve artist</ActionButton></> : <StatusTag tone={application.status === "APPROVED" ? "green" : "red"}>{application.status}</StatusTag>}</div>
            </article>
          ))}{applications.length === 0 && <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">No artist requests in this view.</div>}</section>
        </>
      )}

      {selectedUser && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedUser(null) }}><section role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold text-slate-950">{selectedUser.displayname || selectedUser.username}</h2><p className="text-sm text-slate-500">{selectedUser.email}</p></div><ActionButton variant="quiet" className="h-9 w-9 px-0" onClick={() => setSelectedUser(null)}><X className="h-4 w-4" /></ActionButton></div><dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm"><div><dt className="text-xs text-slate-500">Username</dt><dd className="mt-1 font-medium">{selectedUser.username || "-"}</dd></div><div><dt className="text-xs text-slate-500">Status</dt><dd className="mt-1 font-medium">{selectedUser.status || "ACTIVE"}</dd></div><div><dt className="text-xs text-slate-500">Joined</dt><dd className="mt-1 font-medium">{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : "-"}</dd></div><div><dt className="text-xs text-slate-500">Roles</dt><dd className="mt-1 font-medium">{(selectedUser.roles || []).join(", ") || "-"}</dd></div></dl></section></div>}
      {declineId !== null && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><form onSubmit={(event) => { event.preventDefault(); decideArtist(declineId, "DECLINED") }} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"><h2 className="text-lg font-semibold">Decline artist request</h2><label className="mt-4 block text-sm font-semibold">Reason<textarea required value={declineReason} onChange={(event) => setDeclineReason(event.target.value)} className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2" /></label><div className="mt-4 flex justify-end gap-2"><ActionButton type="button" onClick={() => setDeclineId(null)}>Cancel</ActionButton><ActionButton type="submit" variant="danger">Decline</ActionButton></div></form></div>}
    </>
  )
}

function ModerationPage() {
  const [filter, setFilter] = useState<SongReview["status"] | "ALL">("PENDING")
  const [page, setPage] = useState(0)
  const [reviews, setReviews] = useState<PageResponse<SongReview>>({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 20 })
  const [loadedKey, setLoadedKey] = useState("")
  const loading = loadedKey !== `${filter}:${page}`
  const [selected, setSelected] = useState<SongReview | null>(null)
  const [declineReason, setDeclineReason] = useState("COPYRIGHT")
  const [declineNote, setDeclineNote] = useState("")
  const [declineOpen, setDeclineOpen] = useState(false)

  const fetchReviews = useCallback(
    () => adminApi.songReviews({ page, size: 20, status: filter }),
    [page, filter],
  )

  useEffect(() => {
    let cancelled = false
    fetchReviews()
      .then((result) => { if (!cancelled) setReviews(result) })
      .catch(() => { if (!cancelled) toast.error("Could not load music review queue") })
      .finally(() => { if (!cancelled) setLoadedKey(`${filter}:${page}`) })
    return () => { cancelled = true }
  }, [fetchReviews, filter, page])

  async function loadReviews() {
    try {
      setReviews(await fetchReviews())
      setLoadedKey(`${filter}:${page}`)
    } catch {
      toast.error("Could not reload music review queue")
    }
  }

  async function approveSelected() {
    if (!selected) return
    try {
      await adminApi.approveSong(selected.id)
      toast.success("Song approved")
      setSelected(null)
      await loadReviews()
    } catch {
      toast.error("Could not approve song")
    }
  }

  async function declineSelected(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    try {
      await adminApi.declineSong(selected.id, { reason: declineReason, note: declineNote })
      toast.success("Song declined")
      setSelected(null)
      setDeclineOpen(false)
      setDeclineNote("")
      setDeclineReason("COPYRIGHT")
      await loadReviews()
    } catch {
      toast.error("Could not decline song")
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Content moderation" title="Music review queue" description="Listen to user submissions and approve or decline them with a reason and moderator note." action={<StatusTag tone="amber">{filter === "PENDING" ? reviews.totalElements : "Manual review"}</StatusTag>} />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter music reviews">
        {([["PENDING", "Pending"], ["ACTIVE", "Approved"], ["DECLINED", "Declined"], ["ALL", "All"]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => { setFilter(value); setPage(0) }} className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${filter === value ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{label}{filter === value && <span className="ml-1.5 text-xs opacity-70">{reviews.totalElements}</span>}</button>)}
      </div>
      {loading ? <p className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">Loading review queue…</p> : reviews.content.length ? <section className="space-y-3">{reviews.content.map((item) => (
        <article key={item.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Image src={item.coverUrl || "/1.jpeg"} alt="" fill sizes="80px" className="object-cover" /></div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-slate-900">{item.title}</h2><StatusTag tone={item.status === "PENDING" ? "amber" : item.status === "ACTIVE" ? "green" : "red"}>{item.status}</StatusTag><StatusTag tone={item.isPublic ? "blue" : "neutral"}>{item.isPublic ? "Public after approval" : "Private"}</StatusTag></div>
            <p className="mt-1 text-xs text-slate-500">Uploaded by {item.uploaderName}{item.artistName ? ` · ${item.artistName}` : ""} · {new Date(item.createdAt).toLocaleString()}</p>
            {item.description && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.description}</p>}
            {(item.moderationReason || item.moderationNote) && <p className="mt-1 text-xs text-rose-700">Decline: {item.moderationReason?.replaceAll("_", " ")}{item.moderationNote ? ` — ${item.moderationNote}` : ""}</p>}
            {item.fileUrl && <audio controls preload="none" src={item.fileUrl} className="mt-3 h-9 max-w-md" aria-label={`Listen to ${item.title}`} />}
          </div>
          <div className="flex shrink-0 justify-end"><ActionButton onClick={() => { setSelected(item); setDeclineOpen(false) }}><Eye className="h-4 w-4" aria-hidden="true" />Review</ActionButton></div>
        </article>
      ))}<div className="flex items-center justify-between"><p className="text-xs text-slate-500">Page {reviews.number + 1} of {Math.max(reviews.totalPages, 1)}</p><div className="flex gap-2"><ActionButton disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</ActionButton><ActionButton disabled={page + 1 >= reviews.totalPages} onClick={() => setPage((current) => current + 1)}>Next</ActionButton></div></div></section> : <p className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">No songs in this review state.</p>}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Music submission · {selected.isPublic ? "Public" : "Private"}</p><h2 id="review-title" className="mt-1 text-xl font-semibold text-slate-950">{selected.title}</h2><p className="mt-1 text-sm text-slate-500">Submitted by {selected.uploaderName} · {new Date(selected.createdAt).toLocaleString()}</p></div><ActionButton aria-label="Close review" variant="quiet" className="h-9 w-9 px-0" onClick={() => setSelected(null)}><X className="h-4 w-4" aria-hidden="true" /></ActionButton></div>
            {selected.description && <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{selected.description}</p>}
            <div className="my-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="relative mx-auto aspect-square w-36 overflow-hidden rounded-lg bg-slate-200"><Image src={selected.coverUrl || "/1.jpeg"} alt={`${selected.title} cover`} fill sizes="144px" className="object-cover" /></div>{selected.fileUrl && <audio controls preload="none" src={selected.fileUrl} className="w-full" aria-label={`Listen to ${selected.title}`} />}</div>
            {declineOpen ? (
              <form onSubmit={declineSelected}><label htmlFor="decline-reason" className="mb-1.5 block text-sm font-semibold text-slate-800">Reason for declining <span className="text-rose-600">*</span></label><select id="decline-reason" value={declineReason} onChange={(event) => setDeclineReason(event.target.value)} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"><option value="COPYRIGHT">Copyright concern</option><option value="POLICY_VIOLATION">Policy violation</option><option value="AUDIO_QUALITY">Audio quality</option><option value="METADATA">Incorrect metadata</option><option value="DUPLICATE">Duplicate upload</option><option value="OTHER">Other</option></select><label htmlFor="decline-note" className="mt-3 mb-1.5 block text-sm font-semibold text-slate-800">Moderator note <span className="font-normal text-slate-500">(optional)</span></label><textarea id="decline-note" maxLength={2000} value={declineNote} onChange={(event) => setDeclineNote(event.target.value)} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15" placeholder="Explain what needs to change..." /><div className="mt-4 flex justify-end gap-2"><ActionButton type="button" onClick={() => setDeclineOpen(false)}>Back</ActionButton><ActionButton type="submit" variant="danger"><X className="h-4 w-4" aria-hidden="true" />Decline song</ActionButton></div></form>
            ) : (
              selected.status === "PENDING" && <div className="flex flex-wrap justify-end gap-2"><ActionButton onClick={() => setDeclineOpen(true)} variant="danger"><X className="h-4 w-4" aria-hidden="true" />Decline</ActionButton><ActionButton onClick={approveSelected} variant="primary"><Check className="h-4 w-4" aria-hidden="true" />Approve</ActionButton></div>
            )}
          </section>
        </div>
      )}
    </>
  )
}

type BannerDraft = { title: string; eyebrow: string; description: string; buttonLabel: string; placement: string; targetUrl: string; imageUrl: string; imageFit: "cover" | "contain"; imagePosition: "center" | "top" | "bottom" | "left" | "right" }

function BannersPage() {
  const [banners, setBanners] = useState<AdminBanner[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const emptyDraft: BannerDraft = { title: "", eyebrow: "", description: "", buttonLabel: "", placement: "Landing page · Hero", targetUrl: "", imageUrl: "", imageFit: "cover", imagePosition: "center" }
  const [draft, setDraft] = useState<BannerDraft>(emptyDraft)

  useEffect(() => {
    adminApi.banners().then(setBanners).catch(() => toast.error("Could not load banners"))
  }, [])

  function openCreateForm() {
    setEditingId(null)
    setDraft(emptyDraft)
    setShowForm((open) => !open)
  }

  function openEditForm(banner: AdminBanner) {
    setEditingId(banner.id)
    setDraft({ title: banner.title, eyebrow: banner.eyebrow || "", description: banner.description || "", buttonLabel: banner.buttonLabel || "", placement: banner.placement, targetUrl: banner.targetUrl || "", imageUrl: banner.imageUrl || "", imageFit: banner.imageFit || "cover", imagePosition: banner.imagePosition || "center" })
    setShowForm(true)
  }

  async function saveBanner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const payload = { ...draft, targetUrl: draft.targetUrl || undefined, imageUrl: draft.imageUrl || undefined }
      const saved = editingId !== null
        ? await adminApi.updateBanner(editingId, payload)
        : await adminApi.createBanner(payload)
      setBanners((current) => editingId !== null
        ? current.map((banner) => banner.id === saved.id ? saved : banner)
        : [saved, ...current])
      toast.success(editingId !== null ? "Banner updated" : "Banner created as draft")
      setDraft(emptyDraft)
      setEditingId(null)
      setShowForm(false)
    } catch {
      toast.error("Could not save banner")
    }
  }

  async function toggleBanner(banner: AdminBanner) {
    const status = banner.status === "LIVE" ? "PAUSED" : "LIVE"
    try {
      const updated = await adminApi.updateBannerStatus(banner.id, status)
      setBanners((current) => current.map((item) => item.id === banner.id ? updated : item))
      toast.success(`Banner ${status === "LIVE" ? "published" : "paused"}`)
    } catch {
      toast.error("Could not update banner status")
    }
  }

  async function removeBanner(id: number) {
    try {
      await adminApi.deleteBanner(id)
      setBanners((current) => current.filter((banner) => banner.id !== id))
      toast.success("Banner deleted")
    } catch {
      toast.error("Could not delete banner")
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Banner management" title="Campaign banners" description="Plan promotional placements across the landing page and homepage." action={<ActionButton variant="primary" onClick={openCreateForm}><Plus className="h-4 w-4" aria-hidden="true" />New banner</ActionButton>} />
      {showForm && <form onSubmit={saveBanner} className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 xl:grid-cols-3">
        <label className="text-xs font-semibold text-slate-700">Eyebrow<TextInput maxLength={120} value={draft.eyebrow} onChange={(event) => setDraft({ ...draft, eyebrow: event.target.value })} placeholder="Featured campaign" className="mt-1.5" /></label>
        <label className="text-xs font-semibold text-slate-700">Banner headline<TextInput required maxLength={200} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Campaign headline" className="mt-1.5" /></label>
        <label className="text-xs font-semibold text-slate-700">Placement<select value={draft.placement} onChange={(event) => setDraft({ ...draft, placement: event.target.value })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"><option>Landing page · Hero</option><option>Homepage · Featured</option></select></label>
        <label className="text-xs font-semibold text-slate-700 md:col-span-2 xl:col-span-3">Description<textarea maxLength={2000} rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Supporting copy displayed in the carousel" className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-slate-700">Button label<TextInput maxLength={80} value={draft.buttonLabel} onChange={(event) => setDraft({ ...draft, buttonLabel: event.target.value })} placeholder="Explore campaign" className="mt-1.5" /></label>
        <label className="text-xs font-semibold text-slate-700">Destination<TextInput value={draft.targetUrl} onChange={(event) => setDraft({ ...draft, targetUrl: event.target.value })} placeholder="/home/music/newest" className="mt-1.5" /></label>
        <div className="text-xs font-semibold text-slate-700">Banner image<MediaImageLibrary mode="picker" value={draft.imageUrl} onSelect={(imageUrl) => setDraft((current) => ({ ...current, imageUrl }))} /></div>
        <label className="text-xs font-semibold text-slate-700">Image fit<select value={draft.imageFit} onChange={(event) => setDraft({ ...draft, imageFit: event.target.value as BannerDraft["imageFit"] })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"><option value="cover">Fill frame (crop if needed)</option><option value="contain">Show full image</option></select></label>
        <label className="text-xs font-semibold text-slate-700">Image position<select value={draft.imagePosition} onChange={(event) => setDraft({ ...draft, imagePosition: event.target.value as BannerDraft["imagePosition"] })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option></select></label>
        {draft.imageUrl && <div className="md:col-span-2 xl:col-span-3"><p className="mb-1.5 text-xs font-semibold text-slate-700">Carousel frame preview</p><div className="relative aspect-[16/6] overflow-hidden rounded-lg bg-slate-900" style={{ backgroundImage: `url("${draft.imageUrl}")`, backgroundSize: draft.imageFit, backgroundPosition: draft.imagePosition, backgroundRepeat: "no-repeat" }}><span className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" /><span className="absolute bottom-3 left-4 text-sm font-semibold text-white">{draft.title || "Banner headline"}</span></div></div>}
        <div className="flex justify-end gap-2 md:col-span-2 xl:col-span-3"><ActionButton type="button" onClick={() => setShowForm(false)}>Cancel</ActionButton>
        <ActionButton variant="primary" type="submit"><Check className="h-4 w-4" aria-hidden="true" />{editingId === null ? "Create" : "Save changes"}</ActionButton>
        </div></form>}
      <div className="grid gap-4 xl:grid-cols-2">{banners.map((banner, index) => (
        <article key={banner.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className={`relative flex min-h-40 flex-col justify-between overflow-hidden bg-cover bg-center p-5 ${index % 2 === 0 ? "bg-gradient-to-br from-[#1a2636] via-[#27384a] to-[#ef6b45]" : "bg-gradient-to-br from-[#322554] via-[#6a4d83] to-[#ee9b65]"}`} style={banner.imageUrl ? { backgroundImage: `linear-gradient(#11182766,#11182766),url("${banner.imageUrl}")`, backgroundSize: `cover, ${banner.imageFit || "cover"}`, backgroundPosition: `center, ${banner.imagePosition || "center"}` } : undefined}>
            <div className="relative z-10 flex items-center justify-between text-white/85"><span className="inline-flex items-center gap-1.5 text-xs font-semibold"><ImageIcon className="h-4 w-4" aria-hidden="true" />{banner.placement}</span><StatusTag tone={banner.status === "LIVE" ? "green" : banner.status === "PAUSED" ? "amber" : "neutral"}>{banner.status}</StatusTag></div>
            <div className="relative z-10"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">{banner.eyebrow || "Wonder Music"}</p><h2 className="mt-1 max-w-md text-2xl font-semibold leading-tight text-white">{banner.title}</h2>{banner.description && <p className="mt-2 max-w-md text-sm text-white/80">{banner.description}</p>}{banner.buttonLabel && <p className="mt-3 text-xs font-semibold text-white/90">Button: {banner.buttonLabel}</p>}</div>
            <span className="pointer-events-none absolute -right-8 -top-14 h-48 w-48 rounded-full border-[24px] border-white/10" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-xs font-semibold text-slate-500">Destination</p><p className="mt-1 text-sm font-medium text-slate-800">{banner.targetUrl || "Not set"}</p></div><div className="flex gap-1"><ActionButton variant="quiet" aria-label={`Edit ${banner.title}`} onClick={() => openEditForm(banner)}><Pencil className="h-4 w-4" aria-hidden="true" /></ActionButton><ActionButton onClick={() => toggleBanner(banner)}>{banner.status === "LIVE" ? "Pause" : "Publish"}</ActionButton><ActionButton variant="quiet" aria-label={`Delete ${banner.title}`} onClick={() => removeBanner(banner.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /></ActionButton></div></div>
        </article>
      ))}</div>
      {banners.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">No banners created yet.</div>}
    </>
  )
}

function MediaPage() {
  return (
    <>
      <SectionHeading eyebrow="Media management" title="Image library" description="Upload and reuse banner artwork and other admin images stored in Cloudinary." />
      <MediaImageLibrary mode="manage" />
    </>
  )
}

function GenresPage() {
  const [genres, setGenres] = useState<Genre[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<Genre["id"] | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [cover, setCover] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState("")
  const [currentCover, setCurrentCover] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    adminApi.genres()
      .then((result) => { if (!cancelled) setGenres(result) })
      .catch(() => { if (!cancelled) setError("Genres could not be loaded.") })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview)
  }, [coverPreview])

  function chooseCover(file: File | null) {
    setCover(file)
    setCoverPreview(file ? URL.createObjectURL(file) : "")
  }

  function clearForm() {
    setEditingId(null)
    setName("")
    setDescription("")
    setCover(null)
    setCoverPreview("")
    setCurrentCover("")
    setError("")
  }

  function editGenre(genre: Genre) {
    if (genre.id == null) return
    setEditingId(genre.id)
    setName(genre.name)
    setDescription(genre.description || "")
    setCover(null)
    setCoverPreview("")
    setCurrentCover(genre.imageUrl || "")
    setError("")
  }

  async function saveGenre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!cover && (editingId == null || !currentCover)) {
      setError("Choose a cover image for this genre.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const payload = { name: name.trim(), description: description.trim() }
      if (editingId != null) {
        const updated = await adminApi.updateGenre(editingId, { ...payload, image: cover || undefined })
        setGenres((current) => current.map((genre) => genre.id === updated.id ? updated : genre).sort((a, b) => a.name.localeCompare(b.name)))
        toast.success("Genre updated")
      } else {
        if (!cover) throw new Error("Choose a cover image for this genre.")
        const created = await adminApi.createGenre({ ...payload, image: cover })
        setGenres((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)))
        toast.success("Genre created")
      }
      publishAdminLiveUpdate("genres")
      clearForm()
    } catch (saveError: unknown) {
      const message = getErrorMessage(saveError, "Could not save genre.")
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteGenre(genre: Genre) {
    if (genre.id == null || !window.confirm(`Delete the "${genre.name}" genre?`)) return
    try {
      await adminApi.deleteGenre(genre.id)
      setGenres((current) => current.filter((item) => item.id !== genre.id))
      publishAdminLiveUpdate("genres")
      toast.success("Genre deleted")
      if (editingId === genre.id) clearForm()
    } catch (deleteError: unknown) {
      toast.error(getErrorMessage(deleteError, "Could not delete genre."))
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Content management" title="Genres" description="Manage the categories and cover artwork shown across the music experience." action={<StatusTag tone="blue">{genres.length} genres</StatusTag>} />
      {error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
        <form onSubmit={saveGenre} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 border-b border-slate-100 pb-4">
            <p className="text-xs font-medium text-slate-500">{editingId != null ? "Update an existing category" : "Create a new category"}</p>
            <h2 className="mt-1 text-base font-semibold text-slate-950">{editingId != null ? "Edit genre" : "New genre"}</h2>
          </div>
          <label className="block text-xs font-semibold text-slate-700">Genre name
            <TextInput required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Indie pop" className="mt-1.5" />
          </label>
          <label className="mt-4 block text-xs font-semibold text-slate-700">Description <span className="font-normal text-slate-400">Optional</span>
            <textarea maxLength={1000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe this genre" className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15" />
          </label>
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Cover image {editingId != null && <span className="font-normal text-slate-400">Optional when editing</span>}</p>
            <label className="flex min-h-[92px] cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 transition hover:border-[#e9633b] hover:bg-slate-100">
              <span className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-200 text-slate-500">
                {(coverPreview || currentCover) ? <Image src={coverPreview || currentCover} alt="Genre cover preview" fill unoptimized sizes="64px" className="object-cover" /> : <ImageIcon className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-slate-800">{cover?.name || (currentCover ? "Current cover image" : "Choose cover image")}</span>
                <span className="mt-1 block text-[11px] text-slate-500">JPEG, PNG, WebP, GIF or AVIF · max 10 MB</span>
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(event) => chooseCover(event.target.files?.[0] || null)} className="sr-only" />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            {editingId != null && <ActionButton type="button" onClick={clearForm}>Cancel</ActionButton>}
            <ActionButton type="submit" variant="primary" disabled={saving}>{saving ? "Saving…" : editingId != null ? "Save changes" : "Create genre"}</ActionButton>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">Cover images are uploaded to Cloudinary under MusicApp/Admin/Media/genres.</p>
        </form>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div><h2 className="text-sm font-semibold text-slate-900">All genres</h2><p className="mt-1 text-xs text-slate-500">Cover art and descriptions used throughout the site</p></div>
            <Music2 className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </div>
          {loading ? <p className="px-5 py-10 text-center text-sm text-slate-500">Loading genres…</p> : genres.length ? (
            <ul className="divide-y divide-slate-100">
              {genres.map((genre) => (
                <li key={genre.id ?? genre.name} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image src={genre.imageUrl || "/1.jpeg"} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">{genre.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{genre.description || "No description"}</span>
                  </span>
                  <span className="flex shrink-0 gap-1">
                    <ActionButton variant="quiet" aria-label={`Edit ${genre.name}`} onClick={() => editGenre(genre)}><Pencil className="h-4 w-4" aria-hidden="true" /></ActionButton>
                    <ActionButton variant="quiet" aria-label={`Delete ${genre.name}`} onClick={() => deleteGenre(genre)}><Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" /></ActionButton>
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="px-5 py-12 text-center text-sm text-slate-500">No genres yet. Create one to make it available for music uploads.</p>}
        </section>
      </div>
    </>
  )
}

function SettingsPage() {
  const [languages, setLanguages] = useState<SiteLanguage[]>([])
  const [languageDraft, setLanguageDraft] = useState({ code: "", name: "" })
  const [colors, setColors] = useState<ThemeColor[]>([])

  useEffect(() => {
    Promise.all([adminApi.languages(), adminApi.themeColors()])
      .then(([nextLanguages, nextColors]) => { setLanguages(nextLanguages); setColors(nextColors) })
      .catch(() => toast.error("Could not load web configuration"))
  }, [])

  async function addLanguage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const created = await adminApi.createLanguage({ ...languageDraft, status: "DRAFT" })
      setLanguages((current) => [...current, created].sort((a, b) => a.code.localeCompare(b.code)))
      setLanguageDraft({ code: "", name: "" })
      toast.success("Language added")
    } catch {
      toast.error("Could not add language. Check the code is unique.")
    }
  }

  async function toggleLanguage(language: SiteLanguage) {
    const updated = { ...language, status: language.status === "PUBLISHED" ? "DRAFT" as const : "PUBLISHED" as const }
    try {
      const saved = await adminApi.updateLanguage(language.code, updated)
      setLanguages((current) => current.map((item) => item.code === saved.code ? saved : item))
      toast.success(`Language ${saved.status.toLowerCase()}`)
    } catch {
      toast.error("Could not update language")
    }
  }

  async function removeLanguage(code: string) {
    try {
      await adminApi.deleteLanguage(code)
      setLanguages((current) => current.filter((item) => item.code !== code))
      toast.success("Language removed")
    } catch {
      toast.error("Could not remove language")
    }
  }

  async function saveColor(color: ThemeColor & { colorKey: "PRIMARY" | "BACKGROUND" | "SURFACE" }) {
    try {
      const saved = await adminApi.updateThemeColor(color.colorKey, color)
      setColors((current) => current.map((item) => item.colorKey === saved.colorKey ? saved : item))
      publishAdminLiveUpdate("theme")
      toast.success(`${saved.name} updated for user pages`)
    } catch {
      toast.error("Could not update website color")
    }
  }

  const coreColors = colors.filter((color): color is ThemeColor & { colorKey: "PRIMARY" | "BACKGROUND" | "SURFACE" } => color.colorKey === "PRIMARY" || color.colorKey === "BACKGROUND" || color.colorKey === "SURFACE")

  return (
    <>
      <SectionHeading eyebrow="Web configuration" title="Languages & appearance" description="Manage language options and the three main colors used on user-facing pages." />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Languages className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">Language settings</h2><p className="mt-0.5 text-xs text-slate-500">Manage site language options</p></div></div>
          <div className="p-5">
            <form onSubmit={addLanguage} className="mb-5 grid gap-3 sm:grid-cols-[0.75fr_1.25fr_auto] sm:items-end">
              <label className="text-xs font-semibold text-slate-700">Code<TextInput required maxLength={5} value={languageDraft.code} onChange={(event) => setLanguageDraft({ ...languageDraft, code: event.target.value.toLowerCase() })} placeholder="fr" className="mt-1.5" /></label>
              <label className="text-xs font-semibold text-slate-700">Display name<TextInput required value={languageDraft.name} onChange={(event) => setLanguageDraft({ ...languageDraft, name: event.target.value })} placeholder="Français" className="mt-1.5" /></label>
              <ActionButton variant="primary" type="submit" className="w-full sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add</ActionButton>
            </form>
            <div className="overflow-x-auto"><table className="w-full min-w-[400px] text-left"><caption className="sr-only">Configured site languages</caption><thead className="text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="py-2">Language</th><th className="py-2">Code</th><th className="py-2">Status</th><th className="py-2 text-right"> </th></tr></thead><tbody>{languages.map((language) => <tr key={language.code} className="border-t border-slate-100"><td className="py-3 text-sm font-medium text-slate-800">{language.name}</td><td className="py-3 text-sm text-slate-500">{language.code}</td><td className="py-3"><button type="button" onClick={() => toggleLanguage(language)} aria-label={`Change ${language.name} status`}><StatusTag tone={language.status === "PUBLISHED" ? "green" : "neutral"}>{language.status}</StatusTag></button></td><td className="py-3 text-right"><button type="button" onClick={() => removeLanguage(language.code)} aria-label={`Remove ${language.name}`} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button></td></tr>)}</tbody></table></div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff0ea] text-[#c55332]"><Palette className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">User-facing palette</h2><p className="mt-0.5 text-xs text-slate-500">Only the landing page and user pages use these colors</p></div></div>
          <div className="p-5">
            <ul className="space-y-3">{coreColors.map((color) => <li key={color.colorKey} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3">
              <span className="h-10 w-10 rounded-lg border border-black/10" style={{ backgroundColor: color.hex }} aria-label={`${color.name} swatch`} />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{color.name}</span><span className="text-xs uppercase text-slate-500">{color.colorKey}</span></span>
              <input aria-label={`${color.name} color`} type="color" value={color.hex} onChange={(event) => setColors((current) => current.map((item) => item.colorKey === color.colorKey ? { ...item, hex: event.target.value.toUpperCase() } : item))} className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" />
              <ActionButton variant="primary" onClick={() => saveColor(color)}><Check className="h-4 w-4" aria-hidden="true" />Save</ActionButton>
            </li>)}</ul>
            {coreColors.length !== 3 && <p role="alert" className="mt-3 text-sm text-rose-700">The three main colors are not fully configured. Check that the V4 database migration has been applied.</p>}
          </div>
        </section>
      </div>
    </>
  )
}

function NotificationsPage() {
  const [notices, setNotices] = useState<NotificationCampaign[]>([])
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [audience, setAudience] = useState<NotificationCampaign["audience"]>("ALL")

  useEffect(() => {
    adminApi.notifications().then(setNotices).catch(() => toast.error("Could not load notifications"))
  }, [])

  async function sendNotice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const campaign = await adminApi.sendNotification({ title, message, audience })
      setNotices((current) => [campaign, ...current])
      publishAdminLiveUpdate("notifications")
      setTitle("")
      setMessage("")
      toast.success(`Notification delivered to ${campaign.recipientCount} in-app inboxes`)
    } catch {
      toast.error("Could not send notification")
    }
  }

  async function removeNotice(id: number) {
    try {
      await adminApi.deleteNotification(id)
      setNotices((current) => current.filter((item) => item.id !== id))
      publishAdminLiveUpdate("notifications")
      toast.success("Notification campaign and its inbox messages removed")
    } catch {
      toast.error("Could not remove notification")
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Notification management" title="Notifications" description="Send announcements to selected audiences and review delivered in-app notifications." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Bell className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">Compose notification</h2><p className="mt-0.5 text-xs text-slate-500">Delivered to recipients’ in-app inbox</p></div></div>
          <form onSubmit={sendNotice} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-700">Audience<select value={audience} onChange={(event) => setAudience(event.target.value as NotificationCampaign["audience"])} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900"><option value="ALL">Everyone</option><option value="LISTENERS">Listeners</option><option value="ARTISTS">Artists</option><option value="ADMINS">Administrators</option></select></label>
            <label className="block text-xs font-semibold text-slate-700">Title<TextInput required maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Notification title" className="mt-1.5" /></label>
            <label className="block text-xs font-semibold text-slate-700">Message<textarea required maxLength={500} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a short message..." className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15" /></label>
            <div className="flex justify-end"><ActionButton variant="primary" type="submit"><Send className="h-4 w-4" aria-hidden="true" />Send notification</ActionButton></div>
          </form>
        </section>
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4"><h2 className="text-sm font-semibold text-slate-900">Recent notifications</h2><p className="mt-1 text-xs text-slate-500">{notices.length} campaigns delivered</p></div>
          <ul className="divide-y divide-slate-100">{notices.map((notice) => <li key={notice.id} className="flex gap-3 px-5 py-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><Megaphone className="h-4 w-4" aria-hidden="true" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-slate-900">{notice.title}</h3><StatusTag tone="green">Sent</StatusTag></div><p className="mt-1 text-sm text-slate-600">{notice.message}</p><p className="mt-2 text-xs text-slate-500">{notice.audience}<span className="mx-1.5">·</span>{notice.recipientCount} recipients<span className="mx-1.5">·</span>{new Date(notice.sentAt).toLocaleString()}</p></div><button type="button" aria-label={`Delete ${notice.title}`} onClick={() => removeNotice(notice.id)} className="h-9 w-9 shrink-0 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><Trash2 className="mx-auto h-4 w-4" aria-hidden="true" /></button></li>)}</ul>
          {notices.length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-500">No notification campaigns yet.</p>}
        </section>
      </div>
    </>
  )
}

function ReportsPage() {
  const [reports, setReports] = useState<PageResponse<SongReport>>({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 20 })
  const [filter, setFilter] = useState<SongReport["status"] | "ALL">("OPEN")
  const [page, setPage] = useState(0)
  const [loadedKey, setLoadedKey] = useState("")
  const loading = loadedKey !== `${filter}:${page}`
  const [resolutionNotes, setResolutionNotes] = useState<Record<number, string>>({})

  const fetchReports = useCallback(
    () => adminApi.songReports({ page, size: 20, status: filter }),
    [page, filter],
  )

  useEffect(() => {
    let cancelled = false
    fetchReports()
      .then((result) => { if (!cancelled) setReports(result) })
      .catch(() => { if (!cancelled) toast.error("Could not load song reports") })
      .finally(() => { if (!cancelled) setLoadedKey(`${filter}:${page}`) })
    return () => { cancelled = true }
  }, [fetchReports, filter, page])

  async function loadReports() {
    try {
      setReports(await fetchReports())
      setLoadedKey(`${filter}:${page}`)
    } catch {
      toast.error("Could not reload song reports")
    }
  }

  async function resolve(report: SongReport, status: "RESOLVED" | "DISMISSED") {
    try {
      await adminApi.resolveSongReport(report.id, { status, note: resolutionNotes[report.id] })
      toast.success(status === "RESOLVED" ? "Report resolved" : "Report dismissed")
      await loadReports()
    } catch {
      toast.error("Could not update song report")
    }
  }

  return (
    <>
      <SectionHeading eyebrow="Report management" title="Song reports" description="Review reports submitted against public songs and record their resolution." action={<StatusTag tone="red">{filter === "OPEN" ? reports.totalElements : "Community reports"}</StatusTag>} />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter reports">
        {([["OPEN", "Open"], ["RESOLVED", "Resolved"], ["DISMISSED", "Dismissed"], ["ALL", "All"]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => { setFilter(value); setPage(0) }} className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${filter === value ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{label}{filter === value && <span className="ml-1.5 text-xs opacity-70">{reports.totalElements}</span>}</button>)}
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="px-5 py-12 text-center text-sm text-slate-500">Loading song reports…</p> : reports.content.length ? <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left"><caption className="sr-only">Reports submitted against public songs</caption><thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Reason and details</th><th className="px-4 py-3">Song</th><th className="px-4 py-3">Reporter</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{reports.content.map((report) => <tr key={report.id} className="border-t border-slate-100"><td className="max-w-[280px] px-5 py-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900"><Flag className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />{report.reason.replaceAll("_", " ")}</span>{report.description && <p className="mt-1 text-xs leading-5 text-slate-600">{report.description}</p>}{report.resolutionNote && <p className="mt-1 text-xs text-slate-500">Moderator note: {report.resolutionNote}</p>}</td><td className="px-4 py-4"><p className="text-sm font-semibold text-slate-800">{report.songTitle}</p><p className="mt-1 text-xs text-slate-500">by {report.uploaderName}</p></td><td className="px-4 py-4 text-sm text-slate-600">{report.reporterName}</td><td className="px-4 py-4 text-sm text-slate-500">{new Date(report.createdAt).toLocaleString()}</td><td className="px-4 py-4"><StatusTag tone={report.status === "OPEN" ? "red" : report.status === "RESOLVED" ? "green" : "neutral"}>{report.status}</StatusTag></td><td className="px-5 py-4">{report.status === "OPEN" ? <div className="flex min-w-44 flex-col items-end gap-2"><TextInput aria-label={`Moderator note for report ${report.id}`} maxLength={2000} value={resolutionNotes[report.id] || ""} onChange={(event) => setResolutionNotes((current) => ({ ...current, [report.id]: event.target.value }))} placeholder="Optional note" className="h-8 text-xs" /><div className="flex justify-end gap-1"><ActionButton variant="quiet" title="Dismiss report" aria-label="Dismiss report" onClick={() => resolve(report, "DISMISSED")}><X className="h-4 w-4" aria-hidden="true" /></ActionButton><ActionButton variant="primary" onClick={() => resolve(report, "RESOLVED")}><Check className="h-4 w-4" aria-hidden="true" />Resolve</ActionButton></div></div> : <span className="text-xs text-slate-500">Closed</span>}</td></tr>)}</tbody></table></div> : <p className="px-5 py-12 text-center text-sm text-slate-500">No song reports in this view.</p>}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3"><p className="text-xs text-slate-500">Page {reports.number + 1} of {Math.max(reports.totalPages, 1)}</p><div className="flex gap-2"><ActionButton disabled={page === 0 || loading} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</ActionButton><ActionButton disabled={page + 1 >= reports.totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</ActionButton></div></div>
      </section>
    </>
  )
}

function AnalyticsPage() {
  const [range, setRange] = useState<7 | 30 | 90>(30)
  const [summary, setSummary] = useState<AdminDashboard | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    adminApi.dashboard(range)
      .then((data) => { if (!cancelled) { setSummary(data); setError("") } })
      .catch(() => { if (!cancelled) setError("Could not load analytics for this period.") })
    return () => { cancelled = true }
  }, [range])

  const growth = summary && summary.previousPlays > 0
    ? ((summary.plays - summary.previousPlays) / summary.previousPlays) * 100
    : null
  const maxPlays = Math.max(...(summary?.activity || []).map((day) => day.plays), 1)

  return (
    <>
      <SectionHeading eyebrow="Platform analytics" title="Performance overview" description="Track upload activity and listening engagement across the platform." action={<label className="sr-only" htmlFor="analytics-range">Reporting period</label>} />
      <div className="-mt-3 mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Live database metrics · compared with the previous period</p><select id="analytics-range" value={range} onChange={(event) => setRange(Number(event.target.value) as 7 | 30 | 90)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-[#e9633b] focus:outline-none focus:ring-2 focus:ring-[#e9633b]/15"><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></div>
      {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[{ label: "New uploads", value: summary?.newSongs, icon: ArrowDownToLine }, { label: "Listening plays", value: summary?.plays, icon: Music2 }, { label: "Play change", value: growth === null ? "—" : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`, icon: CheckCheck }, { label: "Registered users", value: summary?.totalUsers, icon: Users }].map(({ label, value, icon: Icon }) => <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-600">{label}</p><Icon className="h-4 w-4 text-slate-400" aria-hidden="true" /></div><p className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{value === undefined ? "—" : typeof value === "number" ? value.toLocaleString() : value}</p><p className="mt-2 text-xs text-slate-500">{label === "Play change" ? "vs preceding period" : `Selected ${range}-day period`}</p></article>)}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold text-slate-950">Listening activity</h2><p className="mt-1 text-xs text-slate-500">Daily plays from recorded listening history</p></div><StatusTag tone="blue">{range} days</StatusTag></div>
        <div role="img" aria-label={`Listening activity chart for the last ${range} days`} className="flex h-56 items-end gap-1 border-b border-l border-slate-200 px-2 pb-2 sm:gap-1.5">{summary?.activity.map((day) => <div key={day.date} className="group relative flex h-full flex-1 items-end"><span className="w-full rounded-t-md bg-[#e9633b]/75 transition-colors group-hover:bg-[#d95732]" style={{ height: `${Math.max(day.plays / maxPlays * 100, day.plays ? 2 : 0)}%` }} title={`${day.date}: ${day.plays} plays`} /></div>)}</div>
        <div className="mt-3 flex justify-between text-[11px] text-slate-500"><span>{summary?.activity[0]?.date || "—"}</span><span>{summary?.activity.at(-1)?.date || "—"}</span></div>
      </section>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Daily uploads</h2><p className="mt-1 text-xs text-slate-500">Songs created in the selected period</p></div><ArrowDownToLine className="h-4 w-4 text-slate-400" aria-hidden="true" /></div><ul className="divide-y divide-slate-100">{(summary?.activity || []).slice(-7).map((day) => <li key={day.date} className="flex justify-between py-3 text-sm"><span className="text-slate-600">{new Date(`${day.date}T00:00:00`).toLocaleDateString()}</span><span className="font-semibold text-slate-900">{day.uploads.toLocaleString()}</span></li>)}</ul></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Activity summary</h2><p className="mt-1 text-xs text-slate-500">Current totals and review queues</p></div><ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" /></div><ul className="divide-y divide-slate-100">{[["Total tracks", summary?.totalSongs], ["New uploads", summary?.newSongs], ["Pending track reviews", summary?.pendingSongs], ["Pending artist requests", summary?.pendingArtistRequests], ["Open reports", summary?.openReports]].map(([label, value]) => <li key={label} className="flex justify-between py-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-semibold text-slate-900">{value === undefined ? "—" : Number(value).toLocaleString()}</span></li>)}</ul></section>
      </div>
    </>
  )
}

function LogsPage() {
  const [logs, setLogs] = useState<PageResponse<import("../types").AdminAuditLog>>({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 20 })
  const [page, setPage] = useState(0)
  const [loadedPage, setLoadedPage] = useState<number | null>(null)
  const [error, setError] = useState("")
  const loading = loadedPage !== page

  useEffect(() => {
    let cancelled = false
    adminApi.auditLogs({ page, size: 20 })
      .then((result) => { if (!cancelled) { setLogs(result); setError("") } })
      .catch(() => { if (!cancelled) setError("Audit logs could not be loaded.") })
      .finally(() => { if (!cancelled) setLoadedPage(page) })
    return () => { cancelled = true }
  }, [page])

  return (
    <>
      <SectionHeading eyebrow="Administration" title="Audit logs" description="Review administrative changes recorded by the platform." action={<StatusTag tone="blue">{logs.totalElements} events</StatusTag>} />
      {error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><ClipboardList className="h-5 w-5 text-slate-500" aria-hidden="true" /><div><h2 className="text-sm font-semibold text-slate-900">Recent administrative activity</h2><p className="mt-1 text-xs text-slate-500">Newest events appear first</p></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left"><caption className="sr-only">Administrative audit events</caption><thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Administrator</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-5 py-3">Date</th></tr></thead><tbody>
          {logs.content.map((log) => <tr key={log.id} className="border-t border-slate-100"><td className="px-5 py-4 text-sm font-medium text-slate-800">{log.actorName || "Deleted account"}</td><td className="px-4 py-4"><StatusTag tone="blue">{log.action.replaceAll("_", " ")}</StatusTag></td><td className="px-4 py-4 text-sm text-slate-600">{log.targetType || "—"}{log.targetId != null ? ` #${log.targetId}` : ""}</td><td className="px-5 py-4 text-sm text-slate-500">{new Date(log.createdAt).toLocaleString()}</td></tr>)}
          {!loading && logs.content.length === 0 && <tr><td colSpan={4} className="px-5 py-12 text-center text-sm text-slate-500">No administrative events have been recorded.</td></tr>}
          {loading && <tr><td colSpan={4} className="px-5 py-12 text-center text-sm text-slate-500">Loading audit logs…</td></tr>}
        </tbody></table></div>
        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3"><p className="text-xs text-slate-500">Page {logs.number + 1} of {Math.max(logs.totalPages, 1)}</p><div className="flex gap-2"><ActionButton disabled={page === 0 || loading} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</ActionButton><ActionButton disabled={page + 1 >= logs.totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</ActionButton></div></div>
      </section>
    </>
  )
}

export default function AdminManagementPages({ section }: { section: AdminSection }) {
  switch (section) {
    case "users":
      return <UsersPage />
    case "moderation":
      return <ModerationPage />
    case "banners":
      return <BannersPage />
    case "genres":
      return <GenresPage />
    case "media":
      return <MediaPage />
    case "settings":
      return <SettingsPage />
    case "notifications":
      return <NotificationsPage />
    case "reports":
      return <ReportsPage />
    case "analytics":
      return <AnalyticsPage />
    case "logs":
      return <LogsPage />
  }
}
