"use client"

import SongList from "../../../Components/SongList"

export default function FeaturedMusicPage() {
  return (
    <main className="w-full min-h-screen bg-[#121212] text-white pl-[280px]">
      <SongList title="Featured Tracks" endpoint="/api/songs" defaultSort="newest" />
    </main>
  )
}
