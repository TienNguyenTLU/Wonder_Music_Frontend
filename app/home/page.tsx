import type { CSSProperties } from "react"
import HomeWorkspace from "../Components/HomeWorkspace"
import Protector from "../Components/Protector"

const homeLayoutStyle = {
  "--sidebar-width": "clamp(14rem, 22vw, 17rem)",
} as CSSProperties

export default function Home() {
  return (
    <Protector>
      <div className="min-h-screen bg-[#0b0908] text-[#f3f1ee]" style={homeLayoutStyle}>
        <HomeWorkspace />
      </div>
    </Protector>
  )
}
