import ArtistsPage from "../../Components/ArtistsPage";
import Player from "../../Components/player";

export default function Artists() {
  return (
    <main className="min-h-screen min-w-0 pb-36 pt-[92px] lg:ml-[var(--sidebar-width,272px)] lg:pt-10">
      <ArtistsPage />
      <Player offsetLeft="var(--sidebar-width)" />
    </main>
  );
}
