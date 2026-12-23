// Shared API types. The Spring Boot backend returns entities/DTOs directly,
// so these mirror the fields the frontend actually consumes.

export type Id = number | string

export type Artist = {
  id?: Id
  userId?: Id | null
  name: string
  bio?: string | null
  avatarUrl?: string | null
  createdAt?: string
}

export type Genre = {
  id?: Id
  name: string
  description?: string | null
}

export type UserRef = {
  id?: Id
  username?: string
  displayname?: string
  email?: string
  avatarUrl?: string | null
}

export type Song = {
  id?: Id
  title?: string
  songName?: string
  description?: string | null
  fileUrl?: string
  coverUrl?: string
  songCoverUrl?: string
  imageUrl?: string
  thumbnailUrl?: string
  duration?: number | string
  status?: string
  isPublic?: boolean
  moderationReason?: string | null
  moderationNote?: string | null
  createdAt?: string
  releaseDate?: string | null
  songCreatedAt?: string
  artist?: Artist | null
  artistName?: string
  genre?: Genre | null
  user?: UserRef | null
}

export type SongRating = {
  averageRating: number
  ratingCount: number
  userRating: number | null
}

export type Playlist = {
  id?: Id
  name?: string
  title?: string
  description?: string | null
  coverUrl?: string | null
  imageUrl?: string | null
  wallpaperUrl?: string | null
  isPublic?: boolean
  songsCount?: number
  averageRating?: number
  ratingCount?: number
  tracks?: unknown[]
  createdAt?: string
  user?: UserRef | null
}

export type Album = {
  id: Id
  artistId: Id
  title: string
  description?: string | null
  coverUrl?: string | null
  status: "DRAFT" | "PUBLISHED"
  isPublic: boolean
  createdAt?: string
  releasedAt?: string | null
  releaseDate?: string | null
  songIds: Id[]
  artistName?: string
  averageRating?: number
  ratingCount?: number
}

export type PlaylistSong = {
  id?: Id
  songId?: Id
  playlistId?: Id
  playlistTitle?: string
  playlistCoverUrl?: string | null
  playlistWallpaperUrl?: string | null
  songName?: string
  fileUrl?: string
  songCoverUrl?: string
  duration?: number
  addedAt?: string
  songCreatedAt?: string
  artistName?: string
  genreName?: string
  song?: Song | null
  playlist?: Playlist | null
}

export type Follow = {
  id?: Id
  user?: UserRef | null
  artist?: Artist | null
}

export type UserProfile = {
  id?: Id
  email?: string
  displayname?: string
  avatarUrl?: string | null
  backgroundUrl?: string | null
  bio?: string | null
  roles?: string[]
}

export type AdminUser = {
  id: number
  username?: string
  email?: string
  displayname?: string
  avatarUrl?: string | null
  status?: string
  createdAt?: string
  roles?: string[]
}

export type ArtistRequest = {
  id: number
  userId?: number
  name?: string
  email?: string
  displayname?: string
  bio?: string
  status: "PENDING" | "APPROVED" | "DECLINED"
  createdAt?: string
}

export type PageResponse<T> = {
  content: T[]
  totalPages: number
  totalElements: number
  number: number
  size: number
}

export type AdminBanner = {
  id: number
  title: string
  eyebrow?: string | null
  description?: string | null
  buttonLabel?: string | null
  placement: string
  targetUrl?: string | null
  imageUrl?: string | null
  imageFit?: "cover" | "contain"
  imagePosition?: "center" | "top" | "bottom" | "left" | "right"
  status: "DRAFT" | "LIVE" | "PAUSED"
  createdAt: string
  updatedAt: string
}

export type SiteLanguage = {
  code: string
  name: string
  status: "PUBLISHED" | "DRAFT"
}

export type ThemeColor = {
  id: number
  name: string
  hex: string
  colorKey?: "PRIMARY" | "BACKGROUND" | "SURFACE" | null
}

export type UserNotification = {
  id: number
  title: string
  message: string
  read: boolean
  createdAt: string
}

export type AdminAuditLog = {
  id: number
  actorId?: number | null
  actorName: string
  action: string
  targetType?: string | null
  targetId?: number | null
  createdAt: string
}

export type AdminMediaImage = {
  id: number
  url: string
  publicId: string
  originalFilename?: string | null
  format?: string | null
  fileSizeBytes: number
  createdAt: string
}

export type SongReview = {
  id: number
  title: string
  description?: string | null
  fileUrl?: string | null
  coverUrl?: string | null
  duration?: number | null
  status: "PENDING" | "ACTIVE" | "DECLINED"
  isPublic: boolean
  moderationReason?: string | null
  moderationNote?: string | null
  createdAt: string
  releaseDate?: string | null
  artistName?: string | null
  uploaderId: number
  uploaderName: string
}

export type SongReport = {
  id: number
  songId: number
  songTitle: string
  uploaderName: string
  reporterId: number
  reporterName: string
  reason: "COPYRIGHT" | "INAPPROPRIATE" | "SPAM" | "OTHER"
  description?: string | null
  status: "OPEN" | "RESOLVED" | "DISMISSED"
  resolutionNote?: string | null
  createdAt: string
}

export type NotificationCampaign = {
  id: number
  title: string
  message: string
  audience: "ALL" | "LISTENERS" | "ARTISTS" | "ADMINS"
  recipientCount: number
  sentAt: string
}

export type AdminDashboard = {
  rangeDays: number
  totalUsers: number
  newUsers: number
  totalSongs: number
  newSongs: number
  plays: number
  previousPlays: number
  pendingSongs: number
  pendingArtistRequests: number
  openReports: number
  activity: { date: string; uploads: number; plays: number }[]
}

export type Track = {
  songId?: Id
  src: string
  title: string
  artist: string
  cover: string
}
