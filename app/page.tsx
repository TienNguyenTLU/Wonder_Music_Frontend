'use client'
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { userApi } from "./axios/axios";
import { hasAdminRole } from "./lib/auth";

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    let cancelled = false
    const token = localStorage.getItem("accessToken")
    if (!token) {
      router.replace("/landingpage")
      return
    }

    userApi.me()
      .then((profile) => {
        if (cancelled) return
        if (!Array.isArray(profile.roles)) {
          localStorage.removeItem("accessToken")
          router.replace("/login")
          return
        }
        router.replace(hasAdminRole(profile.roles) ? "/admin" : "/home")
      })
      .catch(() => {
        if (!cancelled) router.replace("/login")
      })

    return () => { cancelled = true }
  }, [router])
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <p>Loading...</p>
    </div>
  );
}
