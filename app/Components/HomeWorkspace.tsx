"use client"

import { useCallback, useEffect, useState } from "react"
import { http, userApi } from "../axios/axios"
import { hasAdminRole } from "../lib/auth"
import { getErrorMessage } from "../lib/errors"
import type { Playlist, UserProfile } from "../types"
import Homepage from "./homepage"
import Sidebar from "./sidebar"

function fetchPlaylists() {
  return http.get<Playlist[]>("/api/playlists/me")
}

export default function HomeWorkspace() {
  const [profile, setProfile] = useState<UserProfile>({})
  const [profileError, setProfileError] = useState("")
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistsLoading, setPlaylistsLoading] = useState(true)
  const [playlistsError, setPlaylistsError] = useState("")

  const loadPlaylists = useCallback(async () => {
    try {
      const data = await fetchPlaylists()
      setPlaylists(Array.isArray(data) ? data : [])
      setPlaylistsError("")
    } catch (error: unknown) {
      setPlaylistsError(getErrorMessage(error, "Your playlists could not be loaded."))
    } finally {
      setPlaylistsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    userApi.me()
      .then((data) => {
        if (!cancelled) {
          setProfile(data ?? {})
          setProfileError("")
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setProfileError(getErrorMessage(error, "Your profile could not be loaded."))
      })

    fetchPlaylists()
      .then((data) => {
        if (cancelled) return
        setPlaylists(Array.isArray(data) ? data : [])
        setPlaylistsError("")
      })
      .catch((error: unknown) => {
        if (!cancelled) setPlaylistsError(getErrorMessage(error, "Your playlists could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setPlaylistsLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  return (
    <>
      <Sidebar
        displayName={profile.displayname || "Wonder User"}
        avatarUrl={profile.avatarUrl || "/a1.jpeg"}
        isAdmin={hasAdminRole(profile.roles)}
        profileError={profileError}
        playlists={playlists}
        playlistsError={playlistsError}
        onPlaylistsChange={loadPlaylists}
      />
      <Homepage
        playlists={playlists}
        playlistsLoading={playlistsLoading}
        playlistsError={playlistsError}
      />
    </>
  )
}
