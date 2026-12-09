'use client'
import { Suspense } from 'react'
import Protector from '@/app/Components/Protector'
import PlaylistView from '../../Components/playlistView'

export default function HomePlaylists() {
  return (
    <Protector>
      <Suspense fallback={<div className="min-h-screen bg-[#121212] text-white p-8">Loading playlist...</div>}>
        <PlaylistView />
      </Suspense>
    </Protector>
  )
}
