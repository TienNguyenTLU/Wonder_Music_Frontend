"use client"

import SongList from "../../../Components/SongList"

export default function NewestMusicPage() {
  return (
    <main className="min-h-screen min-w-0 pb-32 pt-[92px] text-white lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <SongList title="Newest Releases" endpoint="/api/songs" defaultSort="releaseNewest" />
    </main>
  )
}
