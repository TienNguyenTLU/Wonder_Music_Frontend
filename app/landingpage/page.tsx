import Carousel from "../Components/carousel";
import FeatureArtist from "../Components/featureArtist";
import FeatureMusic from "../Components/featureMusic";
import Membership from "../Components/membership";
import TopBar from "../Components/topbar";
import SearchBar from "../Components/search";
import Footer from "../Components/footer";
import UserThemeProvider from "../Components/UserThemeProvider";
export default function Home() {
  return (
    <UserThemeProvider>
    <main className="w-full overflow-hidden">
        <TopBar />
        <Carousel />
        <SearchBar />
        <FeatureArtist />
        <Membership />
        <FeatureMusic />
        <Footer />
    </main>
    </UserThemeProvider>
  )
}