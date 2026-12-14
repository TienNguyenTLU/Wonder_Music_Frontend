import UserThemeProvider from "../Components/UserThemeProvider"
import Sidebar from "../Components/sidebar"
import Protector from "../Components/Protector"

export default function UserHomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <UserThemeProvider>
      <Protector>
        <Sidebar />
        {children}
      </Protector>
    </UserThemeProvider>
  )
}
