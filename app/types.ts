// Shared API types. The Spring Boot backend returns entities/DTOs directly,
// so these mirror the fields the frontend actually consumes.

export type Id = number | string

export type Artist = {
  id?: Id
  name: string
  bio?: string | null
  avatarUrl?: string | null
  createdAt?: string
}

export type Genre = {
  id?: Id
  name: string
  description?: string | null
  imageUrl?: string | null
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
  createdAt?: string
  songCreatedAt?: string
  artist?: Artist | null
  artistName?: string
  genre?: Genre | null
  user?: UserRef | null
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
  tracks?: unknown[]
  createdAt?: string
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
  email?: string
  displayname?: string
  avatarUrl?: string | null
  roles?: string[]
}

export type Track = {
  src: string
  title: string
  artist: string
  cover: string
}
