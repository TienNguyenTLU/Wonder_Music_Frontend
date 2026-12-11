'use client'
import LoginPage from "../Components/loginpage"
import UserThemeProvider from "../Components/UserThemeProvider"
export default function Home() {
    return (
    <UserThemeProvider>
        <main>
            <LoginPage />
        </main>
    </UserThemeProvider>
    )
}
