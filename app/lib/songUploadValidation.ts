import { z } from "zod"

const MAX_IMAGE = 5 * 1024 * 1024
const MAX_AUDIO = 100 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

export const imageFileSchema = z
  .custom<FileList>()
  .refine((files) => files instanceof FileList && files.length > 0, "Cover is required")
  .refine((files) => !files?.[0] || ACCEPTED_IMAGE_TYPES.includes(files[0].type), "Use a JPEG, PNG or WebP image")
  .refine((files) => !files?.[0] || files[0].size <= MAX_IMAGE, "Cover must be 5 MB or smaller")

export const audioFileSchema = z
  .custom<FileList>()
  .refine((files) => files instanceof FileList && files.length > 0, "Audio file is required")
  .refine((files) => !files?.[0] || files[0].name.toLowerCase().endsWith(".mp3"), "Choose an MP3 file")
  .refine((files) => !files?.[0] || files[0].size <= MAX_AUDIO, "Audio must be 100 MB or smaller")

export const songUploadSchema = z.object({
  title: z.string().min(2, "Title must have at least 2 characters").max(200, "Title is too long"),
  description: z.string().max(500, "Description must be 500 characters or fewer").optional().or(z.literal("")),
  releaseDate: z.string().min(1, "Choose a release date"),
  genreId: z.string().min(1, "Choose a genre"),
  isPublic: z.boolean(),
  cover: imageFileSchema,
  file: audioFileSchema,
})

export type SongUploadFormValues = z.infer<typeof songUploadSchema>
