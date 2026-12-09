'use client'
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem("accessToken")
    if (token) {
      router.push("/home")
    } else {
      router.push("/landingpage")
    }
  }, [router])
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <p>Loading...</p>
    </div>
  );
}
