import ArtistsPage from "../../Components/ArtistsPage";
import Player from "../../Components/player";

export default function Artists() {
  return (
    <main className="w-full min-h-screen bg-[#121212] pl-[280px] pb-28">
      <ArtistsPage />
      <Player offsetLeft={280} />
    </main>
  );
}
