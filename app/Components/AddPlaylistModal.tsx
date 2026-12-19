"use client"

import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import { useEffect, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { ImagePlus, ListMusic, LoaderCircle, LockKeyhole, Plus, X } from "lucide-react"
import { http } from "../axios/axios"
import { getErrorMessage } from "../lib/errors"
import { toast } from "sonner"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

const imageFileSchema = (required: boolean) =>
  z.custom<FileList>()
    .refine((files) => {
      if (!required) return true
      return files instanceof FileList && files.length > 0
    }, "Cover image is required")
    .refine((files) => {
      if (!files || files.length === 0) return true
      return ACCEPTED_IMAGE_TYPES.includes(files[0].type)
    }, "Choose a JPEG, PNG or WebP image")
    .refine((files) => {
      if (!files || files.length === 0) return true
      return files[0].size <= MAX_FILE_SIZE
    }, "Image must be 5 MB or smaller")

const schema = z.object({
  name: z.string().trim().min(4, "Name must be at least 4 characters").max(150, "Name must be 150 characters or fewer"),
  description: z.string().max(500, "Description must be 500 characters or fewer").optional().or(z.literal("")),
  public: z.boolean(),
  cover: imageFileSchema(true),
  wallpaper: imageFileSchema(false).optional(),
})

type FormValues = z.infer<typeof schema>

const fieldClass = "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3.5 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#f16b42] focus:ring-2 focus:ring-[#f16b42]/20"

export default function AddPlaylistModal({ open, onOpenChange, onCreated }: Props) {
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      name: "",
      description: "",
      public: true,
    },
  })

  const coverFile = useWatch({ control, name: "cover" })?.[0]
  const wallpaperFile = useWatch({ control, name: "wallpaper" })?.[0]
  const [coverPreview, setCoverPreview] = useState("")
  const [wallpaperPreview, setWallpaperPreview] = useState("")

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview("")
      return
    }
    const url = URL.createObjectURL(coverFile)
    setCoverPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  useEffect(() => {
    if (!wallpaperFile) {
      setWallpaperPreview("")
      return
    }
    const url = URL.createObjectURL(wallpaperFile)
    setWallpaperPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [wallpaperFile])

  async function onSubmit(values: FormValues) {
    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append("playlist", new Blob([JSON.stringify({
        name: values.name,
        description: values.description?.trim() || null,
        isPublic: values.public,
      })], { type: "application/json" }))
      formData.append("cover", values.cover[0])
      if (values.wallpaper?.[0]) {
        formData.append("wallpaper", values.wallpaper[0])
      }

      await http.post("/api/playlists", formData)
      toast.success("Playlist created")
      reset()
      onOpenChange(false)
      onCreated?.()
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to create playlist"))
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
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#f16b42]/15 text-[#ff815c]">
                <ListMusic className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <Dialog.Title className="text-xl font-semibold tracking-tight">Create a playlist</Dialog.Title>
                <Dialog.Description className="mt-1 max-w-md text-sm leading-5 text-white/55">
                  Give your collection a name and artwork.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close create playlist dialog"
                disabled={submitting}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f16b42] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="min-h-0 overflow-y-auto">
            <div className="grid gap-5 px-5 py-5 sm:px-7 sm:py-6">
              <label className="block text-xs font-semibold text-white/70">
                Playlist name
                <input
                  type="text"
                  maxLength={150}
                  autoComplete="off"
                  {...register("name")}
                  className={fieldClass}
                  placeholder="e.g. Late night drive"
                />
                {errors.name && <span role="alert" className="mt-1.5 block text-xs text-rose-300">{errors.name.message}</span>}
              </label>

              <label className="block text-xs font-semibold text-white/70">
                Description <span className="font-normal text-white/35">Optional</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  {...register("description")}
                  className="mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#f16b42] focus:ring-2 focus:ring-[#f16b42]/20"
                  placeholder="What kind of mood does this playlist have?"
                />
                {errors.description && <span role="alert" className="mt-1.5 block text-xs text-rose-300">{errors.description.message}</span>}
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-white/70">Cover artwork <span className="text-[#ff815c]">Required</span></p>
                  <input
                    id="playlist-cover"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    {...register("cover")}
                    className="sr-only"
                  />
                  <label htmlFor="playlist-cover" className="flex min-h-[92px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-3 transition hover:border-[#f16b42]/60 hover:bg-white/[0.045] focus-within:border-[#f16b42]/60 focus-within:ring-2 focus-within:ring-[#f16b42]/20">
                    {coverPreview
                      ? <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg"><Image src={coverPreview} alt="" fill unoptimized sizes="56px" className="object-cover" /></span>
                      : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-white/45"><ImagePlus className="h-5 w-5" aria-hidden="true" /></span>}
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">{coverFile?.name || "Choose cover image"}</span>
                      <span className="mt-1 block text-[11px] text-white/45">{coverFile ? `${(coverFile.size / 1024 / 1024).toFixed(1)} MB` : "JPEG, PNG or WebP · max 5 MB"}</span>
                    </span>
                  </label>
                  {errors.cover && <p role="alert" className="mt-1.5 text-xs text-rose-300">{errors.cover.message}</p>}
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-white/70">Wallpaper <span className="font-normal text-white/35">Optional</span></p>
                  <input
                    id="playlist-wallpaper"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    {...register("wallpaper")}
                    className="sr-only"
                  />
                  <label htmlFor="playlist-wallpaper" className="flex min-h-[92px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-3 transition hover:border-[#f16b42]/60 hover:bg-white/[0.045] focus-within:border-[#f16b42]/60 focus-within:ring-2 focus-within:ring-[#f16b42]/20">
                    {wallpaperPreview
                      ? <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg"><Image src={wallpaperPreview} alt="" fill unoptimized sizes="56px" className="object-cover" /></span>
                      : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-white/45"><ImagePlus className="h-5 w-5" aria-hidden="true" /></span>}
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">{wallpaperFile?.name || "Choose wallpaper"}</span>
                      <span className="mt-1 block text-[11px] text-white/45">{wallpaperFile ? `${(wallpaperFile.size / 1024 / 1024).toFixed(1)} MB` : "JPEG, PNG or WebP · max 5 MB"}</span>
                    </span>
                  </label>
                  {errors.wallpaper && <p role="alert" className="mt-1.5 text-xs text-rose-300">{errors.wallpaper.message}</p>}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-white/70">Who can see it?</p>
                <Controller name="public" control={control} render={({ field }) => (
                  <fieldset className="mt-2 grid grid-cols-2 gap-2">
                    <legend className="sr-only">Playlist visibility</legend>
                    {[
                      { value: true, label: "Public", description: "Anyone can discover it", Icon: Plus },
                      { value: false, label: "Private", description: "Only you can see it", Icon: LockKeyhole },
                    ].map(({ value, label, description, Icon }) => (
                      <label key={label} className={`cursor-pointer rounded-xl border p-3 transition focus-within:outline focus-within:outline-2 focus-within:outline-[#f16b42] ${field.value === value ? "border-[#f16b42]/60 bg-[#f16b42]/[0.09]" : "border-white/10 bg-white/[0.025] hover:bg-white/[0.05]"}`}>
                        <input
                          type="radio"
                          name={field.name}
                          value={value ? "public" : "private"}
                          checked={field.value === value}
                          onBlur={field.onBlur}
                          onChange={() => field.onChange(value)}
                          className="sr-only"
                        />
                        <span className="flex items-center gap-2 text-sm font-semibold text-white">
                          <Icon className={`h-4 w-4 ${field.value === value ? "text-[#ff815c]" : "text-white/45"}`} aria-hidden="true" />
                          {label}
                        </span>
                        <span className="mt-1 block text-[11px] leading-4 text-white/50">{description}</span>
                      </label>
                    ))}
                  </fieldset>
                )} />
              </div>
            </div>

            <footer className="flex flex-col-reverse gap-2 border-t border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              <Dialog.Close asChild>
                <button type="button" disabled={submitting} className="min-h-10 rounded-xl px-4 text-sm font-semibold text-white/60 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50">
                  Cancel
                </button>
              </Dialog.Close>
              <button type="submit" disabled={submitting} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#f16b42] px-4 text-sm font-semibold text-white shadow-lg shadow-[#f16b42]/15 transition hover:bg-[#ff815c] disabled:cursor-not-allowed disabled:opacity-50">
                {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ListMusic className="h-4 w-4" aria-hidden="true" />}
                {submitting ? "Creating…" : "Create playlist"}
              </button>
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
