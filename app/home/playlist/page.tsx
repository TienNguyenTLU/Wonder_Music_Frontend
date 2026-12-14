'use client'
import { Suspense } from 'react'
import PlaylistView from '../../Components/playlistView'

export default function HomePlaylists() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#121212] text-white p-8">Loading playlist...</div>}>
      <PlaylistView />
    </Suspense>
  )
}
