"use client"

import { useCallback, useEffect, useState } from "react"
import { http } from "../axios/axios"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import { getErrorMessage } from "../lib/errors"
import type { PageResponse, Playlist } from "../types"
import Homepage from "./homepage"

function fetchPlaylists() {
  return http.get<PageResponse<Playlist>>("/api/playlists/me", { params: { page: 0, size: 100 } })
}

export default function HomeWorkspace() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistsLoading, setPlaylistsLoading] = useState(true)
  const [playlistsError, setPlaylistsError] = useState("")

  const loadPlaylists = useCallback(async () => {
    try {
      const data = await fetchPlaylists()
      setPlaylists(data.content)
      setPlaylistsError("")
    } catch (error: unknown) {
      setPlaylistsError(getErrorMessage(error, "Your playlists could not be loaded."))
    } finally {
      setPlaylistsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchPlaylists()
      .then((response) => {
        if (cancelled) return
        setPlaylists(response.content)
        setPlaylistsError("")
      })
      .catch((error: unknown) => {
        if (!cancelled) setPlaylistsError(getErrorMessage(error, "Your playlists could not be loaded."))
      })
      .finally(() => {
        if (!cancelled) setPlaylistsLoading(false)
      })
    const unsubscribe = subscribeToAdminLiveUpdates("playlists", () => {
      if (!cancelled) void loadPlaylists()
    })
    return () => { cancelled = true; unsubscribe() }
  }, [loadPlaylists])

  return (
    <Homepage
      playlists={playlists}
      playlistsLoading={playlistsLoading}
      playlistsError={playlistsError}
    />
  )
}
