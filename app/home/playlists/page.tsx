"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ListMusic, LockKeyhole, Music2, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { http, playlistApi } from "../../axios/axios"
import ConfirmDialog from "../../Components/ConfirmDialog"
import { getErrorMessage } from "../../lib/errors"
import type { PageResponse, Playlist } from "../../types"

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Playlist | null>(null)
  const [deleting, setDeleting] = useState<Playlist | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingBusy, setDeletingBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      http.get<PageResponse<Playlist>>("/api/playlists", { params: { page: 0, size: 40 } }),
      http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } }),
    ]).then(([publicResult, ownResult]) => {
      if (cancelled) return
      if (publicResult.status === "fulfilled") setPlaylists(publicResult.value.content)
      else toast.error(getErrorMessage(publicResult.reason, "Community playlists could not be loaded."))
      if (ownResult.status === "fulfilled") setMyPlaylists(ownResult.value.content)
    }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function savePlaylist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing?.id || saving) return
    const form = new FormData(event.currentTarget)
    setSaving(true)
    try {
      const updated = await playlistApi.update(editing.id, {
        name: String(form.get("name") || "").trim(),
        description: String(form.get("description") || "").trim(),
        isPublic: form.get("isPublic") === "on",
      })
      setMyPlaylists((current) => current.map((item) => item.id === updated.id ? updated : item))
      setPlaylists((current) => current.map((item) => item.id === updated.id ? updated : item))
      setEditing(null)
      toast.success("Playlist updated")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not update playlist"))
    } finally {
      setSaving(false)
    }
  }

  async function deletePlaylist() {
    if (!deleting?.id || deletingBusy) return
    setDeletingBusy(true)
    try {
      await playlistApi.delete(deleting.id)
      setMyPlaylists((current) => current.filter((item) => item.id !== deleting.id))
      setPlaylists((current) => current.filter((item) => item.id !== deleting.id))
      setDeleting(null)
      toast.success("Playlist deleted")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Could not delete playlist"))
    } finally {
      setDeletingBusy(false)
    }
  }

  return (
    <main className="min-h-screen min-w-0 pb-36 pt-[92px] text-[var(--user-text)] lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
        <header className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[var(--wm-brand)]"><ListMusic size={15} aria-hidden="true" /> Community collections</p><h1 className="text-4xl font-bold tracking-[-.045em] text-white sm:text-5xl">Playlists</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/55">Collections made by listeners. Find a mood, press play, and see where it takes you.</p></div>
          <Link href="/home" className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-white/10 px-4 text-sm font-semibold text-white/75 transition hover:border-[var(--wm-brand)]/40 hover:text-white">Back to home <ArrowRight size={15} aria-hidden="true" /></Link>
        </header>
        {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[.82] animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.035]" />)}</div> : <>
          {myPlaylists.length > 0 && <section className="mb-12"><h2 className="mb-4 text-xl font-semibold tracking-tight text-white">Your playlists</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{myPlaylists.map((playlist, index) => <PlaylistCard key={playlist.id ?? index} playlist={playlist} onEdit={() => setEditing(playlist)} onDelete={() => setDeleting(playlist)} />)}</div></section>}
          <section><h2 className="mb-4 text-xl font-semibold tracking-tight text-white">From the community</h2>{playlists.length === 0 ? <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-6 py-14 text-center"><Music2 size={24} className="mx-auto text-[var(--wm-brand)]" aria-hidden="true" /><h3 className="mt-3 text-lg font-semibold text-white">No public playlists yet</h3><p className="mt-1 text-sm text-white/50">Check back later for new collections.</p></div> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{playlists.map((playlist, index) => <PlaylistCard key={playlist.id ?? index} playlist={playlist} />)}</div>}</section>
        </>}
      </div>

      {editing && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEditing(null) }}>
        <form role="dialog" aria-modal="true" aria-labelledby="edit-playlist-title" onSubmit={savePlaylist} className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151616] p-5 text-white shadow-2xl sm:p-6">
          <h2 id="edit-playlist-title" className="text-xl font-semibold">Edit playlist</h2><p className="mt-1 text-sm text-white/50">Update the name, description, and visibility.</p>
          <label className="mt-5 block text-sm font-medium">Name<input name="name" required minLength={4} maxLength={150} defaultValue={editing.name || editing.title || ""} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-[#f16b42]" /></label>
          <label className="mt-4 block text-sm font-medium">Description<textarea name="description" maxLength={500} rows={4} defaultValue={editing.description || ""} className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm outline-none focus:border-[#f16b42]" /></label>
          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-3 text-sm"><input type="checkbox" name="isPublic" defaultChecked={editing.isPublic ?? true} className="accent-[#f16b42]" /><span><span className="block font-semibold">Public playlist</span><span className="mt-0.5 block text-xs text-white/45">Public playlists appear in the community.</span></span></label>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" disabled={saving} onClick={() => setEditing(null)} className="min-h-10 rounded-xl px-4 text-sm text-white/65 hover:bg-white/[0.06]">Cancel</button><button type="submit" disabled={saving} className="min-h-10 rounded-xl bg-[#f16b42] px-4 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button></div>
        </form>
      </div>}
      <ConfirmDialog open={deleting !== null} title="Delete playlist?" description={`“${deleting?.name || deleting?.title || "This playlist"}” and its song ordering will be removed. This cannot be undone.`} busy={deletingBusy} onCancel={() => setDeleting(null)} onConfirm={() => void deletePlaylist()} />
    </main>
  )
}

function PlaylistCard({ playlist, onEdit, onDelete }: { playlist: Playlist; onEdit?: () => void; onDelete?: () => void }) {
  return <article className="group relative rounded-2xl border border-white/[0.08] bg-[#111414] p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--wm-brand)]/40 hover:bg-[#171a19]">
    <Link href={`/home/playlist?id=${encodeURIComponent(String(playlist.id ?? ""))}`} className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--wm-brand)]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-white/[0.06]"><Image src={playlist.coverUrl || playlist.imageUrl || "/banner.jpg"} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" /><span className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-[var(--wm-brand)] text-[#1a0d08] opacity-0 shadow-lg transition group-hover:opacity-100"><Music2 size={18} fill="currentColor" aria-hidden="true" /></span></div>
      <h3 className="mt-3 truncate text-sm font-semibold text-white">{playlist.name || playlist.title || "Untitled playlist"}</h3><p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-white/48">{playlist.description || "A collection from the Wonder Music community."}</p>
    </Link>
    {onEdit && onDelete && <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2.5"><span className="inline-flex items-center gap-1.5 text-[11px] text-white/45">{playlist.isPublic ? <Music2 size={13} /> : <LockKeyhole size={13} />}{playlist.isPublic ? "Public" : "Private"}</span><span className="flex gap-1"><button type="button" onClick={onEdit} aria-label={`Edit ${playlist.name || "playlist"}`} className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/[0.07] hover:text-white"><Pencil size={14} /></button><button type="button" onClick={onDelete} aria-label={`Delete ${playlist.name || "playlist"}`} className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-rose-400/10 hover:text-rose-300"><Trash2 size={14} /></button></span></div>}
  </article>
}
