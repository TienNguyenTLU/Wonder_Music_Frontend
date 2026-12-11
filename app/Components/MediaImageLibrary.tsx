"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Check, ImagePlus, LoaderCircle, Upload, X } from "lucide-react"
import { adminApi } from "../axios/axios"
import type { AdminMediaImage } from "../types"

type Props = {
  mode: "manage" | "picker"
  value?: string
  onSelect?: (url: string) => void
}

const pageSize = 10

export default function MediaImageLibrary({ mode, value, onSelect }: Props) {
  const [images, setImages] = useState<AdminMediaImage[]>([])
  const [page, setPage] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loadedPage, setLoadedPage] = useState<number | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [filename, setFilename] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const previewRef = useRef("")
  const inputRef = useRef<HTMLInputElement>(null)
  const isOpen = mode === "manage" || pickerOpen
  const loading = isOpen && loadedPage !== page

  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    adminApi.mediaImages({ page, size: pageSize })
      .then((result) => {
        if (cancelled) return
        setImages(result.content)
        setTotalElements(result.totalElements)
        setTotalPages(result.totalPages)
        setError("")
      })
      .catch(() => {
        if (!cancelled) setError("The image library could not be loaded.")
      })
      .finally(() => {
        if (!cancelled) setLoadedPage(page)
      })
    return () => { cancelled = true }
  }, [isOpen, page])

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
  }, [])

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    event.target.value = ""
    if (!selected) return
    if (selected.size > 10 * 1024 * 1024) {
      setError("Images must be 10 MB or smaller.")
      return
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    const objectUrl = URL.createObjectURL(selected)
    previewRef.current = objectUrl
    setPreviewUrl(objectUrl)
    setFile(selected)
    setFilename(selected.name.replace(/\.[^.]+$/, "").slice(0, 180))
    setError("")
  }

  async function uploadSelectedFile() {
    if (!file || uploading) return
    setUploading(true)
    setError("")
    try {
      const uploaded = await adminApi.uploadMediaImage(file, filename)
      setImages((current) => [uploaded, ...current.filter((image) => image.id !== uploaded.id)].slice(0, pageSize))
      setTotalElements((current) => current + 1)
      setTotalPages(Math.ceil((totalElements + 1) / pageSize))
      setPage(0)
      setLoadedPage(0)
      setFile(null)
      setFilename("")
      setPreviewUrl("")
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      previewRef.current = ""
      if (mode === "picker") {
        onSelect?.(uploaded.url)
        setPickerOpen(false)
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The image could not be uploaded.")
    } finally {
      setUploading(false)
    }
  }

  function selectImage(image: AdminMediaImage) {
    onSelect?.(image.url)
    setPickerOpen(false)
  }

  const picker = (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={chooseFile}
          className="sr-only"
          aria-label="Choose an image to upload"
        />
        {previewUrl ? (
          <div className="relative h-24 w-full overflow-hidden rounded-lg bg-slate-200 sm:w-40">
            <Image src={previewUrl} alt="Selected image preview" fill unoptimized className="object-cover" />
          </div>
        ) : (
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-white text-slate-500"><ImagePlus className="h-6 w-6" aria-hidden="true" /></span>
        )}
        <div className="min-w-0 flex-1">
          {file ? <>
            <label htmlFor="admin-media-filename" className="text-xs font-semibold text-slate-700">File name</label>
            <input id="admin-media-filename" required maxLength={180} value={filename} onChange={(event) => setFilename(event.target.value)} className="mt-1 h-9 w-full rounded-md border border-slate-300 px-2 text-sm text-slate-900" />
            <p className="mt-1 text-xs text-slate-500">Saved as {filename || "file"}.{({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" } as Record<string, string>)[file.type] || "image"}</p>
          </> : <>
            <p className="text-sm font-semibold text-slate-900">Upload a new image</p>
            <p className="mt-1 text-xs text-slate-500">JPEG, PNG, WebP, GIF or AVIF · up to 10 MB</p>
          </>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />Choose file
          </button>
          {file && <button type="button" disabled={uploading || !filename.trim()} onClick={uploadSelectedFile} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#e9633b] px-3 text-sm font-semibold text-white hover:bg-[#d95732] disabled:opacity-50">
            {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            Upload to library
          </button>}
        </div>
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
      <div>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-900">Saved images</h3><span className="text-xs text-slate-500">Cloudinary · MusicApp/Admin/Media/Images</span></div>
        {loading ? <p className="py-10 text-center text-sm text-slate-500">Loading image library…</p> : images.length ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {images.map((image) => {
              const content = <>
                <span className="relative block h-14 w-20 shrink-0 overflow-hidden rounded-md bg-slate-100">
                  <Image src={image.url} alt="" fill unoptimized sizes="80px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold text-slate-800">{image.originalFilename || image.publicId}</span>
                  <span className="mt-1 block text-[11px] text-slate-500">{(image.fileSizeBytes / 1024 / 1024).toFixed(2)} MB · {new Date(image.createdAt).toLocaleDateString()}</span>
                </span>
                {value === image.url && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check className="h-4 w-4" aria-hidden="true" /></span>}
              </>
              return mode === "picker" ? (
                <button key={image.id} type="button" onClick={() => selectImage(image)} className="flex w-full items-center gap-3 border-b border-slate-100 px-3 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#e9633b]">{content}</button>
              ) : (
                <article key={image.id} className="flex items-center gap-3 border-b border-slate-100 px-3 py-2.5 last:border-b-0">{content}</article>
              )
            })}
          </div>
        ) : !error && <p className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">No images uploaded yet. Upload one to reuse it in banners and other admin forms.</p>}
        {totalPages > 1 && <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-slate-500">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page === 0 || loading} onClick={() => setPage((current) => Math.max(0, current - 1))} className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 disabled:opacity-50">Previous</button>
            <button type="button" disabled={page + 1 >= totalPages || loading} onClick={() => setPage((current) => current + 1)} className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 disabled:opacity-50">Next</button>
          </div>
        </div>}
      </div>
    </div>
  )

  if (mode === "manage") {
    return <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">{picker}</section>
  }

  return (
    <>
      <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white p-2">
        <button type="button" onClick={() => setPickerOpen(true)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {value ? <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-slate-100"><Image src={value} alt="Selected banner" fill unoptimized sizes="96px" className="object-cover" /></span> : <span className="grid h-16 w-24 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-400"><ImagePlus className="h-5 w-5" aria-hidden="true" /></span>}
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">{value ? "Change selected image" : "Choose banner image"}</span><span className="mt-1 block truncate text-xs text-slate-500">{value || "Select an existing asset or upload a new one"}</span></span>
        </button>
        {value && <button type="button" aria-label="Remove banner image" onClick={() => onSelect?.("")} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" aria-hidden="true" /></button>}
      </div>
      {pickerOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setPickerOpen(false) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="media-picker-title" className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
          <header className="mb-5 flex items-start justify-between gap-4"><div><p className="text-xs font-medium text-slate-500">Media library</p><h2 id="media-picker-title" className="mt-1 text-xl font-semibold text-slate-950">Choose banner image</h2></div><button type="button" aria-label="Close image library" onClick={() => setPickerOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" aria-hidden="true" /></button></header>
          {picker}
        </section>
      </div>}
    </>
  )
}
