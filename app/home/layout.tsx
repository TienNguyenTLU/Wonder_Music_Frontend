import UserThemeProvider from "../Components/UserThemeProvider"

export default function UserHomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <UserThemeProvider>{children}</UserThemeProvider>
}
