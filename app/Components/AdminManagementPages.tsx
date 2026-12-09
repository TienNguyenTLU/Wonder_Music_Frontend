"use client"

import { useState, type ButtonHTMLAttributes, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react"
import {
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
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
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"

type AdminSection = "users" | "moderation" | "banners" | "settings" | "notifications" | "reports" | "analytics"
type ButtonVariant = "primary" | "secondary" | "danger" | "quiet"

type DemoUser = {
  id: number
  name: string
  email: string
  role: "Listener" | "Artist" | "Admin"
  status: "Active" | "Suspended"
  joined: string
}

type ReviewItem = {
  id: number
  title: string
  artist: string
  kind: "Track" | "Album art" | "Artist profile"
  submitted: string
  status: "Pending" | "Approved" | "Declined"
  reason?: string
}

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

function PreviewNotice() {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
      <p><span className="font-semibold">Preview mode.</span> Sample data and actions are local to this screen; they are not saved or sent.</p>
    </div>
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
  const [users, setUsers] = useState<DemoUser[]>([
    { id: 1, name: "Maya Chen", email: "maya.chen@example.com", role: "Listener", status: "Active", joined: "Dec 08, 2026" },
    { id: 2, name: "Jordan Lee", email: "jordan.lee@example.com", role: "Artist", status: "Active", joined: "Dec 06, 2026" },
    { id: 3, name: "Sam Rivera", email: "sam.rivera@example.com", role: "Listener", status: "Suspended", joined: "Dec 03, 2026" },
    { id: 4, name: "Noah Williams", email: "noah.w@example.com", role: "Listener", status: "Active", joined: "Nov 29, 2026" },
  ])
  const [applications, setApplications] = useState([
    { id: 1, name: "Luna Park", email: "luna.park@example.com", genre: "Indie pop", submitted: "Dec 09, 2026", status: "Pending" },
    { id: 2, name: "Theo Rivers", email: "theo.rivers@example.com", genre: "Electronic", submitted: "Dec 08, 2026", status: "Pending" },
    { id: 3, name: "Milo Gray", email: "milo.gray@example.com", genre: "Jazz", submitted: "Dec 05, 2026", status: "Pending" },
  ])
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<DemoUser | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [draft, setDraft] = useState({ name: "", email: "", role: "Listener" as DemoUser["role"] })
  const filteredUsers = users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()))

  function openCreate() {
    setEditing(null)
    setDraft({ name: "", email: "", role: "Listener" })
    setShowForm(true)
  }

  function openEdit(user: DemoUser) {
    setEditing(user)
    setDraft({ name: user.name, email: user.email, role: user.role })
    setShowForm(true)
  }

  function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editing) {
      setUsers((current) => current.map((user) => user.id === editing.id ? { ...user, ...draft } : user))
      toast.success("User updated in preview")
    } else {
      setUsers((current) => [{ id: Date.now(), ...draft, status: "Active", joined: "Today" }, ...current])
      toast.success("User added to preview")
    }
    setShowForm(false)
  }

  function removeUser(id: number) {
    setUsers((current) => current.filter((user) => user.id !== id))
    toast.success("User removed from preview")
  }

  function decideArtist(id: number, status: "Approved" | "Declined") {
    setApplications((current) => current.map((application) => application.id === id ? { ...application, status } : application))
    toast.success(`Artist application ${status.toLowerCase()} in preview`)
  }

  return (
    <>
      <SectionHeading
        eyebrow="User management"
        title="Users & artist applications"
        description="Manage account access and review requests to become a verified artist."
        action={tab === "users" ? <ActionButton variant="primary" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Add user</ActionButton> : undefined}
      />
      <PreviewNotice />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm" role="tablist" aria-label="User management views">
          <button type="button" role="tab" aria-selected={tab === "users"} onClick={() => setTab("users")} className={`min-h-9 rounded-md px-3 text-sm font-semibold transition-colors ${tab === "users" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Users <span className="ml-1 text-xs opacity-70">{users.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === "artists"} onClick={() => setTab("artists")} className={`min-h-9 rounded-md px-3 text-sm font-semibold transition-colors ${tab === "artists" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Artist applications <span className="ml-1 text-xs opacity-70">{applications.filter((item) => item.status === "Pending").length}</span></button>
        </div>
        {tab === "users" && <SearchBox value={query} onChange={setQuery} placeholder="Search name or email" />}
      </div>

      {tab === "users" ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div><h2 className="text-sm font-semibold text-slate-900">All users</h2><p className="mt-1 text-xs text-slate-500">{filteredUsers.length} accounts shown</p></div>
            <Users className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <caption className="sr-only">User accounts with role and status</caption>
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-5 py-3.5"><p className="text-sm font-semibold text-slate-900">{user.name}</p><p className="mt-0.5 text-xs text-slate-500">{user.email}</p></td>
                    <td className="px-4 py-3.5"><StatusTag tone={user.role === "Admin" ? "blue" : "neutral"}>{user.role}</StatusTag></td>
                    <td className="px-4 py-3.5"><StatusTag tone={user.status === "Active" ? "green" : "red"}>{user.status}</StatusTag></td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{user.joined}</td>
                    <td className="px-5 py-3.5"><div className="flex justify-end gap-1">
                      <ActionButton aria-label={`Edit ${user.name}`} title="Edit user" variant="quiet" className="h-9 w-9 px-0" onClick={() => openEdit(user)}><Pencil className="h-4 w-4" aria-hidden="true" /></ActionButton>
                      <ActionButton aria-label={`Remove ${user.name}`} title="Remove user" variant="quiet" className="h-9 w-9 px-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => removeUser(user.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /></ActionButton>
                    </div></td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">No users match your search.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          {applications.map((application) => (
            <article key={application.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#fff0ea] text-sm font-bold text-[#c55332]">{application.name.split(" ").map((part) => part[0]).join("")}</span>
                <div><h2 className="text-sm font-semibold text-slate-900">{application.name}</h2><p className="mt-0.5 text-xs text-slate-500">{application.email}</p><p className="mt-2 text-xs text-slate-600">Genre: <span className="font-medium">{application.genre}</span><span className="mx-2 text-slate-300">•</span>Applied {application.submitted}</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <StatusTag tone={application.status === "Pending" ? "amber" : application.status === "Approved" ? "green" : "red"}>{application.status}</StatusTag>
                {application.status === "Pending" && <><ActionButton variant="secondary" onClick={() => decideArtist(application.id, "Declined")}><X className="h-4 w-4" aria-hidden="true" />Decline</ActionButton><ActionButton variant="primary" onClick={() => decideArtist(application.id, "Approved")}><Check className="h-4 w-4" aria-hidden="true" />Approve artist</ActionButton></>}
              </div>
            </article>
          ))}
        </section>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="user-form-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="mb-5 flex items-start justify-between"><div><h2 id="user-form-title" className="text-lg font-semibold text-slate-950">{editing ? "Edit user" : "Add user"}</h2><p className="mt-1 text-sm text-slate-500">Changes apply to this preview only.</p></div><ActionButton aria-label="Close dialog" variant="quiet" className="h-9 w-9 px-0" onClick={() => setShowForm(false)}><X className="h-4 w-4" aria-hidden="true" /></ActionButton></div>
            <form onSubmit={saveUser} className="space-y-4">
              <label className="block text-xs font-semibold text-slate-700">Full name<TextInput required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-1.5" placeholder="Name" /></label>
              <label className="block text-xs font-semibold text-slate-700">Email<TextInput required type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="mt-1.5" placeholder="name@example.com" /></label>
              <label className="block text-xs font-semibold text-slate-700">Account role<select value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value as DemoUser["role"] })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#e9633b] focus:outline-none focus:ring-2 focus:ring-[#e9633b]/15"><option>Listener</option><option>Artist</option><option>Admin</option></select></label>
              <div className="flex justify-end gap-2 pt-2"><ActionButton type="button" onClick={() => setShowForm(false)}>Cancel</ActionButton><ActionButton type="submit" variant="primary">{editing ? "Save changes" : "Create user"}</ActionButton></div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

function ModerationPage() {
  const [items, setItems] = useState<ReviewItem[]>([
    { id: 1, title: "Glasshouse", artist: "Luna Park", kind: "Track", submitted: "12 min ago", status: "Pending" },
    { id: 2, title: "Night Drive — cover art", artist: "Theo Rivers", kind: "Album art", submitted: "38 min ago", status: "Pending" },
    { id: 3, title: "Artist profile", artist: "Milo Gray", kind: "Artist profile", submitted: "1 hour ago", status: "Pending" },
    { id: 4, title: "Soft Landing", artist: "Ari Wells", kind: "Track", submitted: "Yesterday", status: "Approved" },
  ])
  const [filter, setFilter] = useState<ReviewItem["status"] | "All">("Pending")
  const [selected, setSelected] = useState<ReviewItem | null>(null)
  const [reason, setReason] = useState("")
  const [declineOpen, setDeclineOpen] = useState(false)
  const visibleItems = items.filter((item) => filter === "All" || item.status === filter)

  function updateStatus(id: number, status: ReviewItem["status"], declineReason?: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, status, reason: declineReason } : item))
    setSelected(null)
    setDeclineOpen(false)
    setReason("")
    toast.success(`Content ${status.toLowerCase()} in preview`)
  }

  function submitDecline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || !reason.trim()) return
    updateStatus(selected.id, "Declined", reason.trim())
  }

  return (
    <>
      <SectionHeading eyebrow="Content moderation" title="Review queue" description="Inspect submitted content and record clear approval or decline decisions." action={<StatusTag tone="amber">{items.filter((item) => item.status === "Pending").length} awaiting review</StatusTag>} />
      <PreviewNotice />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter moderation items">
        {(["Pending", "Approved", "Declined", "All"] as const).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${filter === value ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{value}<span className="ml-1.5 text-xs opacity-70">{value === "All" ? items.length : items.filter((item) => item.status === value).length}</span></button>)}
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <caption className="sr-only">Submitted music and artist content awaiting moderation</caption>
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Submission</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Review</th></tr></thead>
            <tbody>{visibleItems.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="px-5 py-4"><p className="text-sm font-semibold text-slate-900">{item.title}</p><p className="mt-0.5 text-xs text-slate-500">by {item.artist}</p>{item.reason && <p className="mt-1 text-xs text-rose-700">Reason: {item.reason}</p>}</td>
                <td className="px-4 py-4 text-sm text-slate-600">{item.kind}</td><td className="px-4 py-4 text-sm text-slate-500">{item.submitted}</td>
                <td className="px-4 py-4"><StatusTag tone={item.status === "Pending" ? "amber" : item.status === "Approved" ? "green" : "red"}>{item.status}</StatusTag></td>
                <td className="px-5 py-4"><div className="flex justify-end"><ActionButton onClick={() => { setSelected(item); setDeclineOpen(false) }}><Eye className="h-4 w-4" aria-hidden="true" />Review</ActionButton></div></td>
              </tr>
            ))}</tbody>
          </table>
          {visibleItems.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">No submissions in this view.</p>}
        </div>
      </section>
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{selected.kind} review</p><h2 id="review-title" className="mt-1 text-xl font-semibold text-slate-950">{selected.title}</h2><p className="mt-1 text-sm text-slate-500">Submitted by {selected.artist} · {selected.submitted}</p></div><ActionButton aria-label="Close review" variant="quiet" className="h-9 w-9 px-0" onClick={() => setSelected(null)}><X className="h-4 w-4" aria-hidden="true" /></ActionButton></div>
            <div className="my-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex h-32 items-center justify-center rounded-lg bg-gradient-to-br from-slate-200 via-slate-100 to-[#fff0ea]"><Music2 className="h-9 w-9 text-slate-400" aria-hidden="true" /></div><p className="mt-3 text-xs leading-5 text-slate-600">Preview placeholder. Submitted media is not connected in this UI prototype.</p></div>
            {declineOpen ? (
              <form onSubmit={submitDecline}><label htmlFor="decline-reason" className="mb-1.5 block text-sm font-semibold text-slate-800">Reason for declining <span className="text-rose-600">*</span></label><textarea id="decline-reason" required minLength={5} value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15" placeholder="Explain what needs to change..." /><div className="mt-4 flex justify-end gap-2"><ActionButton type="button" onClick={() => setDeclineOpen(false)}>Back</ActionButton><ActionButton type="submit" variant="danger" disabled={reason.trim().length < 5}><X className="h-4 w-4" aria-hidden="true" />Decline with reason</ActionButton></div></form>
            ) : (
              <div className="flex flex-wrap justify-end gap-2"><ActionButton onClick={() => setDeclineOpen(true)} variant="danger"><X className="h-4 w-4" aria-hidden="true" />Decline</ActionButton><ActionButton onClick={() => updateStatus(selected.id, "Approved")} variant="primary"><Check className="h-4 w-4" aria-hidden="true" />Approve</ActionButton></div>
            )}
          </section>
        </div>
      )}
    </>
  )
}

type BannerDraft = { title: string; placement: string; target: string }

function BannersPage() {
  const [banners, setBanners] = useState([
    { id: 1, title: "Discover your next favorite", placement: "Landing page · Hero", target: "/discover", status: "Live" },
    { id: 2, title: "Fresh tracks this week", placement: "Homepage · Featured", target: "/home/music/newest", status: "Scheduled" },
  ])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState<BannerDraft>({ title: "", placement: "Landing page · Hero", target: "" })

  function openCreateForm() {
    setEditingId(null)
    setDraft({ title: "", placement: "Landing page · Hero", target: "" })
    setShowForm((open) => !open)
  }

  function openEditForm(banner: (typeof banners)[number]) {
    setEditingId(banner.id)
    setDraft({ title: banner.title, placement: banner.placement, target: banner.target })
    setShowForm(true)
  }

  function saveBanner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editingId !== null) {
      setBanners((current) => current.map((banner) => banner.id === editingId ? { ...banner, ...draft } : banner))
      toast.success("Banner updated in preview")
    } else {
      setBanners((current) => [{ id: Date.now(), ...draft, status: "Draft" }, ...current])
      toast.success("Banner added to preview")
    }
    setDraft({ title: "", placement: "Landing page · Hero", target: "" })
    setEditingId(null)
    setShowForm(false)
  }

  function toggleBanner(id: number) {
    setBanners((current) => current.map((banner) => banner.id === id ? { ...banner, status: banner.status === "Live" ? "Paused" : "Live" } : banner))
    toast.success("Banner status updated in preview")
  }

  function removeBanner(id: number) {
    setBanners((current) => current.filter((banner) => banner.id !== id))
    toast.success("Banner removed from preview")
  }

  return (
    <>
      <SectionHeading eyebrow="Banner management" title="Campaign banners" description="Plan promotional placements across the landing page and homepage." action={<ActionButton variant="primary" onClick={openCreateForm}><Plus className="h-4 w-4" aria-hidden="true" />New banner</ActionButton>} />
      <PreviewNotice />
      {showForm && <form onSubmit={saveBanner} className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-end">
        <label className="text-xs font-semibold text-slate-700">Banner headline<TextInput required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Campaign headline" className="mt-1.5" /></label>
        <label className="text-xs font-semibold text-slate-700">Placement<select value={draft.placement} onChange={(event) => setDraft({ ...draft, placement: event.target.value })} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"><option>Landing page · Hero</option><option>Homepage · Featured</option><option>Homepage · Sidebar</option></select></label>
        <label className="text-xs font-semibold text-slate-700">Destination<TextInput value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} placeholder="/discover" className="mt-1.5" /></label>
        <ActionButton variant="primary" type="submit"><Check className="h-4 w-4" aria-hidden="true" />{editingId === null ? "Create" : "Save changes"}</ActionButton>
      </form>}
      <div className="grid gap-4 xl:grid-cols-2">{banners.map((banner, index) => (
        <article key={banner.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className={`relative flex min-h-40 flex-col justify-between overflow-hidden p-5 ${index % 2 === 0 ? "bg-gradient-to-br from-[#1a2636] via-[#27384a] to-[#ef6b45]" : "bg-gradient-to-br from-[#322554] via-[#6a4d83] to-[#ee9b65]"}`}>
            <div className="relative z-10 flex items-center justify-between text-white/85"><span className="inline-flex items-center gap-1.5 text-xs font-semibold"><ImageIcon className="h-4 w-4" aria-hidden="true" />{banner.placement}</span><StatusTag tone={banner.status === "Live" ? "green" : banner.status === "Scheduled" ? "blue" : "neutral"}>{banner.status}</StatusTag></div>
            <div className="relative z-10"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">Wonder Music</p><h2 className="mt-1 max-w-md text-2xl font-semibold leading-tight text-white">{banner.title}</h2></div>
            <span className="pointer-events-none absolute -right-8 -top-14 h-48 w-48 rounded-full border-[24px] border-white/10" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-xs font-semibold text-slate-500">Destination</p><p className="mt-1 text-sm font-medium text-slate-800">{banner.target || "Not set"}</p></div><div className="flex gap-1"><ActionButton variant="quiet" aria-label={`Edit ${banner.title}`} onClick={() => openEditForm(banner)}><Pencil className="h-4 w-4" aria-hidden="true" /></ActionButton><ActionButton onClick={() => toggleBanner(banner.id)}>{banner.status === "Live" ? "Pause" : "Publish"}</ActionButton><ActionButton variant="quiet" aria-label={`Delete ${banner.title}`} onClick={() => removeBanner(banner.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /></ActionButton></div></div>
        </article>
      ))}</div>
      {banners.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">No banners created yet.</div>}
    </>
  )
}

function SettingsPage() {
  const [languages, setLanguages] = useState([{ code: "en", name: "English", status: "Published" }, { code: "vi", name: "Tiếng Việt", status: "Published" }, { code: "ja", name: "日本語", status: "Draft" }])
  const [languageDraft, setLanguageDraft] = useState({ code: "", name: "" })
  const [colors, setColors] = useState([{ name: "Brand orange", hex: "#E9633B" }, { name: "Midnight", hex: "#111827" }, { name: "Canvas", hex: "#F5F6F8" }])
  const [colorDraft, setColorDraft] = useState({ name: "", hex: "#e9633b" })

  function addLanguage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLanguages((current) => [...current, { ...languageDraft, status: "Draft" }])
    setLanguageDraft({ code: "", name: "" })
    toast.success("Language added to preview")
  }

  function addColor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setColors((current) => [...current, colorDraft])
    setColorDraft({ name: "", hex: "#e9633b" })
    toast.success("Theme color added to preview")
  }

  return (
    <>
      <SectionHeading eyebrow="Web configuration" title="Languages & appearance" description="Configure the languages and color tokens available to the product team." />
      <PreviewNotice />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Languages className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">Language settings</h2><p className="mt-0.5 text-xs text-slate-500">Manage site language options</p></div></div>
          <div className="p-5">
            <form onSubmit={addLanguage} className="mb-5 grid gap-3 sm:grid-cols-[0.75fr_1.25fr_auto] sm:items-end">
              <label className="text-xs font-semibold text-slate-700">Code<TextInput required maxLength={5} value={languageDraft.code} onChange={(event) => setLanguageDraft({ ...languageDraft, code: event.target.value.toLowerCase() })} placeholder="fr" className="mt-1.5" /></label>
              <label className="text-xs font-semibold text-slate-700">Display name<TextInput required value={languageDraft.name} onChange={(event) => setLanguageDraft({ ...languageDraft, name: event.target.value })} placeholder="Français" className="mt-1.5" /></label>
              <ActionButton variant="primary" type="submit" className="w-full sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add</ActionButton>
            </form>
            <div className="overflow-x-auto"><table className="w-full min-w-[400px] text-left"><caption className="sr-only">Configured site languages</caption><thead className="text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="py-2">Language</th><th className="py-2">Code</th><th className="py-2">Status</th><th className="py-2 text-right"> </th></tr></thead><tbody>{languages.map((language) => <tr key={language.code} className="border-t border-slate-100"><td className="py-3 text-sm font-medium text-slate-800">{language.name}</td><td className="py-3 text-sm text-slate-500">{language.code}</td><td className="py-3"><StatusTag tone={language.status === "Published" ? "green" : "neutral"}>{language.status}</StatusTag></td><td className="py-3 text-right"><button type="button" onClick={() => { setLanguages((current) => current.filter((item) => item.code !== language.code)); toast.success("Language removed from preview") }} aria-label={`Remove ${language.name}`} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button></td></tr>)}</tbody></table></div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff0ea] text-[#c55332]"><Palette className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">Theme colors</h2><p className="mt-0.5 text-xs text-slate-500">Add colors to the shared design palette</p></div></div>
          <div className="p-5">
            <form onSubmit={addColor} className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
              <label className="text-xs font-semibold text-slate-700">Color name<TextInput required value={colorDraft.name} onChange={(event) => setColorDraft({ ...colorDraft, name: event.target.value })} placeholder="Accent coral" className="mt-1.5" /></label>
              <label className="text-xs font-semibold text-slate-700">Color<input type="color" value={colorDraft.hex} onChange={(event) => setColorDraft({ ...colorDraft, hex: event.target.value })} className="mt-1.5 block h-10 w-16 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" /></label>
              <ActionButton variant="primary" type="submit"><Plus className="h-4 w-4" aria-hidden="true" />Add color</ActionButton>
            </form>
            <ul className="space-y-2">{colors.map((color) => <li key={`${color.name}-${color.hex}`} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"><span className="h-9 w-9 rounded-lg border border-black/10" style={{ backgroundColor: color.hex }} aria-label={`${color.name} swatch`} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{color.name}</span><span className="text-xs uppercase text-slate-500">{color.hex}</span></span><button type="button" onClick={() => { setColors((current) => current.filter((item) => item.name !== color.name)); toast.success("Theme color removed from preview") }} aria-label={`Remove ${color.name}`} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button></li>)}</ul>
          </div>
        </section>
      </div>
    </>
  )
}

type Notice = { id: number; title: string; message: string; audience: string; sent: string; status: "Sent" | "Draft" }

function NotificationsPage() {
  const [notices, setNotices] = useState<Notice[]>([
    { id: 1, title: "New releases are here", message: "Explore this week's newest music.", audience: "All listeners", sent: "Today · 09:30", status: "Sent" },
    { id: 2, title: "Artist profile reminder", message: "Complete your profile to reach more listeners.", audience: "Artists", sent: "Yesterday · 16:10", status: "Sent" },
  ])
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [audience, setAudience] = useState("All listeners")

  function sendNotice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotices((current) => [{ id: Date.now(), title, message, audience, sent: "Just now", status: "Sent" }, ...current])
    setTitle("")
    setMessage("")
    toast.success("Notification sent in preview")
  }

  return (
    <>
      <SectionHeading eyebrow="Notification management" title="Notifications" description="Compose announcements and review recent in-app messages." />
      <PreviewNotice />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Bell className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-sm font-semibold text-slate-900">Compose notification</h2><p className="mt-0.5 text-xs text-slate-500">Preview only; nothing will be sent</p></div></div>
          <form onSubmit={sendNotice} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-700">Audience<select value={audience} onChange={(event) => setAudience(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900"><option>All listeners</option><option>Artists</option><option>Administrators</option></select></label>
            <label className="block text-xs font-semibold text-slate-700">Title<TextInput required maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Notification title" className="mt-1.5" /></label>
            <label className="block text-xs font-semibold text-slate-700">Message<textarea required maxLength={500} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a short message..." className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#e9633b] focus:ring-2 focus:ring-[#e9633b]/15" /></label>
            <div className="flex justify-end"><ActionButton variant="primary" type="submit"><Send className="h-4 w-4" aria-hidden="true" />Send preview</ActionButton></div>
          </form>
        </section>
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4"><h2 className="text-sm font-semibold text-slate-900">Recent notifications</h2><p className="mt-1 text-xs text-slate-500">{notices.length} messages in preview</p></div>
          <ul className="divide-y divide-slate-100">{notices.map((notice) => <li key={notice.id} className="flex gap-3 px-5 py-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><Megaphone className="h-4 w-4" aria-hidden="true" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-slate-900">{notice.title}</h3><StatusTag tone={notice.status === "Sent" ? "green" : "neutral"}>{notice.status}</StatusTag></div><p className="mt-1 text-sm text-slate-600">{notice.message}</p><p className="mt-2 text-xs text-slate-500">{notice.audience}<span className="mx-1.5">·</span>{notice.sent}</p></div><button type="button" aria-label={`Delete ${notice.title}`} onClick={() => { setNotices((current) => current.filter((item) => item.id !== notice.id)); toast.success("Notification removed from preview") }} className="h-9 w-9 shrink-0 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ef6b45]"><Trash2 className="mx-auto h-4 w-4" aria-hidden="true" /></button></li>)}</ul>
        </section>
      </div>
    </>
  )
}

type DemoReport = { id: number; category: string; target: string; reporter: string; submitted: string; status: "Open" | "Resolved" | "Dismissed" }

function ReportsPage() {
  const [reports, setReports] = useState<DemoReport[]>([
    { id: 1, category: "Copyright concern", target: "Glasshouse · Track", reporter: "Listener #1042", submitted: "Today · 10:14", status: "Open" },
    { id: 2, category: "Harassment", target: "Comment on artist profile", reporter: "Listener #0876", submitted: "Today · 08:42", status: "Open" },
    { id: 3, category: "Incorrect metadata", target: "Blue Hour · Track", reporter: "Listener #2231", submitted: "Yesterday", status: "Resolved" },
  ])
  const [filter, setFilter] = useState<DemoReport["status"] | "All">("Open")
  const visibleReports = reports.filter((report) => filter === "All" || report.status === filter)

  function resolve(id: number, status: DemoReport["status"]) {
    setReports((current) => current.map((report) => report.id === id ? { ...report, status } : report))
    toast.success(`Report ${status.toLowerCase()} in preview`)
  }

  return (
    <>
      <SectionHeading eyebrow="Report management" title="User reports" description="Triage reports submitted by the community and track their resolution." action={<StatusTag tone="red">{reports.filter((report) => report.status === "Open").length} open reports</StatusTag>} />
      <PreviewNotice />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter reports">
        {(["Open", "Resolved", "Dismissed", "All"] as const).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${filter === value ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{value}<span className="ml-1.5 text-xs opacity-70">{value === "All" ? reports.length : reports.filter((report) => report.status === value).length}</span></button>)}
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left"><caption className="sr-only">Reports submitted by users</caption><thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Report</th><th className="px-4 py-3">Reported item</th><th className="px-4 py-3">Submitted by</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{visibleReports.map((report) => <tr key={report.id} className="border-t border-slate-100"><td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900"><Flag className="h-4 w-4 text-rose-500" aria-hidden="true" />{report.category}</span></td><td className="px-4 py-4 text-sm text-slate-600">{report.target}</td><td className="px-4 py-4 text-sm text-slate-600">{report.reporter}</td><td className="px-4 py-4 text-sm text-slate-500">{report.submitted}</td><td className="px-4 py-4"><StatusTag tone={report.status === "Open" ? "red" : report.status === "Resolved" ? "green" : "neutral"}>{report.status}</StatusTag></td><td className="px-5 py-4"><div className="flex justify-end gap-1">{report.status === "Open" ? <><ActionButton variant="quiet" title="Dismiss report" aria-label="Dismiss report" onClick={() => resolve(report.id, "Dismissed")}><X className="h-4 w-4" aria-hidden="true" /></ActionButton><ActionButton variant="primary" onClick={() => resolve(report.id, "Resolved")}><Check className="h-4 w-4" aria-hidden="true" />Resolve</ActionButton></> : <ActionButton variant="quiet" onClick={() => resolve(report.id, "Open")}><ArrowUpRight className="h-4 w-4" aria-hidden="true" />Reopen</ActionButton>}</div></td></tr>)}</tbody></table></div>
        {visibleReports.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">No reports in this view.</p>}
      </section>
    </>
  )
}

const analytics = {
  "7 days": { uploads: "312", plays: "184.2k", growth: "+8.4%", bars: [42, 58, 46, 74, 62, 82, 68] },
  "30 days": { uploads: "1,284", plays: "824.6k", growth: "+14.2%", bars: [38, 48, 42, 60, 53, 70, 64, 82, 72, 90, 77, 96] },
  "90 days": { uploads: "3,760", plays: "2.41m", growth: "+21.7%", bars: [32, 38, 35, 44, 49, 45, 54, 60, 56, 68, 74, 86] },
}

function AnalyticsPage() {
  const [range, setRange] = useState<keyof typeof analytics>("30 days")
  const summary = analytics[range]
  return (
    <>
      <SectionHeading eyebrow="Platform analytics" title="Performance overview" description="Track upload activity and listening engagement across the platform." action={<label className="sr-only" htmlFor="analytics-range">Reporting period</label>} />
      <div className="-mt-3 mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Demo metrics · not connected to production analytics</p><select id="analytics-range" value={range} onChange={(event) => setRange(event.target.value as keyof typeof analytics)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-[#e9633b] focus:outline-none focus:ring-2 focus:ring-[#e9633b]/15"><option>7 days</option><option>30 days</option><option>90 days</option></select></div>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[{ label: "Uploads", value: summary.uploads, icon: ArrowDownToLine }, { label: "Listening plays", value: summary.plays, icon: Music2 }, { label: "Engagement growth", value: summary.growth, icon: CheckCheck }, { label: "Avg. session", value: "24m 18s", icon: Bell }].map(({ label, value, icon: Icon }) => <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-600">{label}</p><Icon className="h-4 w-4 text-slate-400" aria-hidden="true" /></div><p className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{value}</p><p className="mt-2 text-xs text-slate-500">Compared with previous period</p></article>)}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold text-slate-950">Listening activity</h2><p className="mt-1 text-xs text-slate-500">Daily plays · sample trend for the selected period</p></div><StatusTag tone="blue">{range}</StatusTag></div>
        <div role="img" aria-label={`Sample listening activity chart for ${range}`} className="flex h-56 items-end gap-2 border-b border-l border-slate-200 px-2 pb-2 sm:gap-3">{summary.bars.map((height, index) => <div key={`${range}-${index}`} className="group relative flex h-full flex-1 items-end"><span className="w-full rounded-t-md bg-[#e9633b]/75 transition-colors group-hover:bg-[#d95732]" style={{ height: `${height}%` }} title={`${height} relative plays`} /></div>)}</div>
        <div className="mt-3 flex justify-between text-[11px] text-slate-500"><span>Start of period</span><span>End of period</span></div>
      </section>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Top listening genres</h2><p className="mt-1 text-xs text-slate-500">Share of plays · sample data</p></div><Music2 className="h-4 w-4 text-slate-400" aria-hidden="true" /></div>{[["Pop", 78], ["R&B", 61], ["Electronic", 46], ["Jazz", 33]].map(([name, width]) => <div key={name} className="mb-4 last:mb-0"><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium text-slate-700">{name}</span><span className="text-slate-500">{width}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#e9633b]" style={{ width: `${width}%` }} /></div></div>)}</section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Activity summary</h2><p className="mt-1 text-xs text-slate-500">This period · sample data</p></div><ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" /></div><ul className="divide-y divide-slate-100">{[["New uploads", summary.uploads], ["Listening plays", summary.plays], ["Reports received", "28"], ["Moderation decisions", "146"]].map(([label, value]) => <li key={label} className="flex justify-between py-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-semibold text-slate-900">{value}</span></li>)}</ul></section>
      </div>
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
    case "settings":
      return <SettingsPage />
    case "notifications":
      return <NotificationsPage />
    case "reports":
      return <ReportsPage />
    case "analytics":
      return <AnalyticsPage />
  }
}
