'use client'
import SignUpPage from "../Components/signuppage"
import UserThemeProvider from "../Components/UserThemeProvider"
export default function Home() {
    return (
    <UserThemeProvider>
        <main>
            <SignUpPage />
        </main>
    </UserThemeProvider>
    )
};
