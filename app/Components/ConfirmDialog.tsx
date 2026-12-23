"use client"

import { AlertTriangle, LoaderCircle } from "lucide-react"

type Props = {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmDialog({ open, title, description, confirmLabel = "Delete", busy = false, onCancel, onConfirm }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel() }}>
      <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description" className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171819] p-5 text-white shadow-[0_28px_90px_rgba(0,0,0,.65)] sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-400/10 text-rose-300"><AlertTriangle size={19} aria-hidden="true" /></span>
          <div className="min-w-0"><h2 id="confirm-dialog-title" className="text-base font-semibold">{title}</h2><p id="confirm-dialog-description" className="mt-1.5 text-sm leading-6 text-white/55">{description}</p></div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" disabled={busy} onClick={onCancel} className="min-h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-white/70 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50">Cancel</button>
          <button type="button" disabled={busy} onClick={onConfirm} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-wait disabled:opacity-60">{busy && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}{busy ? "Deleting…" : confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
