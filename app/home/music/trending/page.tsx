"use client"

import SongList from "../../../Components/SongList"

export default function TrendingMusicPage() {
  return (
    <main className="min-h-screen min-w-0 pb-32 pt-[92px] text-white lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <SongList title="Trending Tracks" endpoint="/api/songs" defaultSort="releaseNewest" />
    </main>
  )
}
