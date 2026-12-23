"use client"

import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import { useEffect, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FileAudio2, ImagePlus, LoaderCircle, Music2, Upload, X } from "lucide-react"
import { http, songApi } from "../axios/axios"
import { getErrorMessage } from "../lib/errors"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import { songUploadSchema, type SongUploadFormValues } from "../lib/songUploadValidation"
import { toast } from "sonner"
import type { Genre, PageResponse } from "../types"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

const fieldClass = "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3.5 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#f16b42] focus:ring-2 focus:ring-[#f16b42]/20"

function localToday() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}

export default function AddSongModal({ open, onOpenChange, onCreated }: Props) {
  const [submitting, setSubmitting] = useState(false)
  const [genres, setGenres] = useState<Genre[]>([])
  const [genreError, setGenreError] = useState("")
  const [coverPreview, setCoverPreview] = useState("")
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<SongUploadFormValues>({
    resolver: zodResolver(songUploadSchema),
    mode: "onChange",
    defaultValues: { title: "", description: "", releaseDate: localToday(), genreId: "", isPublic: true },
  })

  const coverFiles = useWatch({ control, name: "cover" })
  const audioFiles = useWatch({ control, name: "file" })
  const coverFile = coverFiles?.[0]
  const audioFile = audioFiles?.[0]

  useEffect(() => {
    let cancelled = false
    const refreshGenres = () => {
      http.get<PageResponse<Genre>>("/api/genres", { params: { page: 0, size: 100 } })
        .then((response) => {
          if (cancelled) return
          setGenres(response.content)
          setGenreError("")
        })
        .catch((error: unknown) => {
          if (!cancelled) setGenreError(getErrorMessage(error, "Genres could not be loaded."))
        })
    }
    refreshGenres()
    const unsubscribe = subscribeToAdminLiveUpdates("genres", refreshGenres)
    return () => { cancelled = true; unsubscribe() }
  }, [])

  useEffect(() => () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview)
  }, [coverPreview])

  async function onSubmit(values: SongUploadFormValues) {
    try {
      setSubmitting(true)
      await songApi.upload({
        title: values.title,
        description: values.description || "",
        releaseDate: values.releaseDate,
        genreId: Number(values.genreId),
        isPublic: values.isPublic,
      }, values.file[0], values.cover[0])
      toast.success("Upload submitted for admin review")
      reset()
      setCoverPreview("")
      onOpenChange(false)
      onCreated?.()
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to create song"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[min(94vw,620px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#111112] text-white shadow-[0_32px_100px_rgba(0,0,0,0.65)] focus:outline-none">
          <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-5 sm:px-7">
            <div className="flex items-start gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#f16b42]/15 text-[#ff815c]"><Music2 className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <Dialog.Title className="text-xl font-semibold tracking-tight">Upload a track</Dialog.Title>
                <Dialog.Description className="mt-1 max-w-md text-sm leading-5 text-white/55">Add your audio and artwork. Every track is reviewed before it can appear publicly.</Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close upload dialog" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42]"><X className="h-4 w-4" aria-hidden="true" /></button>
            </Dialog.Close>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="min-h-0 overflow-y-auto">
            <div className="grid gap-5 px-5 py-5 sm:px-7 sm:py-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-white/70">Track title
                  <input type="text" {...register("title")} className={fieldClass} placeholder="Give your track a name" />
                  {errors.title && <span className="mt-1.5 block text-xs text-rose-300">{errors.title.message}</span>}
                </label>
                <label className="block text-xs font-semibold text-white/70">Genre
                  <Controller name="genreId" control={control} render={({ field }) => (
                    <select {...field} className={`${fieldClass} appearance-none`}>
                      <option value="" className="bg-[#171718]">Select genre</option>
                      {genres.map((genre) => <option key={genre.id} value={String(genre.id)} className="bg-[#171718]">{genre.name}</option>)}
                    </select>
                  )} />
                  {errors.genreId && <span className="mt-1.5 block text-xs text-rose-300">{errors.genreId.message}</span>}
                  {genreError && <span role="alert" className="mt-1.5 block text-xs text-rose-300">{genreError}</span>}
                  {!genreError && genres.length === 0 && <span className="mt-1.5 block text-xs text-white/45">No genres are available yet.</span>}
                </label>
              </div>

              <label className="block text-xs font-semibold text-white/70">Release date
                <input type="date" {...register("releaseDate")} className={fieldClass} />
                {errors.releaseDate && <span className="mt-1.5 block text-xs text-rose-300">{errors.releaseDate.message}</span>}
                <span className="mt-1.5 block text-[11px] font-normal text-white/40">This is the music release date, separate from the upload date.</span>
              </label>

              <label className="block text-xs font-semibold text-white/70">Description <span className="font-normal text-white/35">Optional</span>
                <textarea {...register("description")} rows={3} className="mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#f16b42] focus:ring-2 focus:ring-[#f16b42]/20" placeholder="Share a little context about your track" />
                {errors.description && <span className="mt-1.5 block text-xs text-rose-300">{errors.description.message}</span>}
              </label>

              <div>
                <p className="text-xs font-semibold text-white/70">Visibility after approval</p>
                <Controller name="isPublic" control={control} render={({ field }) => (
                  <fieldset className="mt-2 grid grid-cols-2 gap-2">
                    <legend className="sr-only">Track visibility</legend>
                    {[
                      { value: true, label: "Public", description: "Discoverable by everyone" },
                      { value: false, label: "Private", description: "Only shown in your uploads" },
                    ].map((option) => (
                      <label key={option.label} className={`cursor-pointer rounded-xl border p-3 text-left transition focus-within:outline focus-within:outline-2 focus-within:outline-[#f16b42] ${field.value === option.value ? "border-[#f16b42]/60 bg-[#f16b42]/[0.09]" : "border-white/10 bg-white/[0.025] hover:bg-white/[0.05]"}`}>
                        <input type="radio" name={field.name} value={option.value ? "public" : "private"} checked={field.value === option.value} onBlur={field.onBlur} onChange={() => field.onChange(option.value)} className="sr-only" />
                        <span className="block text-sm font-semibold text-white">{option.label}</span>
                        <span className="mt-1 block text-[11px] leading-4 text-white/50">{option.description}</span>
                      </label>
                    ))}
                  </fieldset>
                )} />
                <p className="mt-2 text-[11px] leading-4 text-white/40">All submissions are reviewed. Private tracks never appear in public listings.</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-white/70">Cover artwork</p>
                  <input id="upload-cover" type="file" accept="image/jpeg,image/png,image/webp" {...register("cover", { onChange: (event) => setCoverPreview(event.target.files?.[0] ? URL.createObjectURL(event.target.files[0]) : "") })} className="sr-only" />
                  <label htmlFor="upload-cover" className="flex min-h-[88px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-3 transition hover:border-[#f16b42]/60 hover:bg-white/[0.045] focus-within:border-[#f16b42]/60 focus-within:ring-2 focus-within:ring-[#f16b42]/20">
                    {coverPreview ? <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg"><Image src={coverPreview} alt="Cover preview" fill unoptimized sizes="56px" className="object-cover" /></span> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-white/45"><ImagePlus className="h-5 w-5" aria-hidden="true" /></span>}
                    <span className="min-w-0"><span className="block truncate text-xs font-semibold text-white">{coverFile?.name || "Choose cover image"}</span><span className="mt-1 block text-[11px] text-white/45">JPEG, PNG or WebP · max 5 MB</span></span>
                  </label>
                  {errors.cover && <p className="mt-1.5 text-xs text-rose-300">{errors.cover.message}</p>}
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-white/70">Audio file</p>
                  <input id="upload-audio" type="file" accept=".mp3,audio/mpeg" {...register("file")} className="sr-only" />
                  <label htmlFor="upload-audio" className="flex min-h-[88px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-3 transition hover:border-[#f16b42]/60 hover:bg-white/[0.045] focus-within:border-[#f16b42]/60 focus-within:ring-2 focus-within:ring-[#f16b42]/20">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-[#ff815c]"><FileAudio2 className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="min-w-0"><span className="block truncate text-xs font-semibold text-white">{audioFile?.name || "Choose MP3 audio"}</span><span className="mt-1 block text-[11px] text-white/45">{audioFile ? `${(audioFile.size / 1024 / 1024).toFixed(1)} MB` : "MP3 · max 100 MB"}</span></span>
                  </label>
                  {errors.file && <p className="mt-1.5 text-xs text-rose-300">{errors.file.message}</p>}
                </div>
              </div>
            </div>

            <footer className="flex flex-col-reverse gap-2 border-t border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-[11px] text-white/40">Your track stays out of public listings until it is approved.</p>
              <div className="flex justify-end gap-2">
                <Dialog.Close asChild><button type="button" className="min-h-10 rounded-xl px-4 text-sm font-semibold text-white/60 transition hover:bg-white/[0.06] hover:text-white">Cancel</button></Dialog.Close>
                <button type="submit" disabled={submitting || genres.length === 0} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#f16b42] px-4 text-sm font-semibold text-white shadow-lg shadow-[#f16b42]/15 transition hover:bg-[#ff815c] disabled:cursor-not-allowed disabled:opacity-50">
                  {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
                  {submitting ? "Uploading…" : "Submit for review"}
                </button>
              </div>
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
