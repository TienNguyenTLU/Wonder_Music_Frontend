import Sidebar from "../Components/sidebar"
import Protector from "../Components/Protector"

export default function UserHomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Protector>
      <Sidebar />
      {children}
    </Protector>
  )
}
