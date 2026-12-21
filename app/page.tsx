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
    <div className="flex min-h-screen items-center justify-center bg-[#090a0d] font-sans text-white">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-white/65 shadow-2xl">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#f16b42]" aria-hidden="true" />
        Opening your listening room...
      </div>
    </div>
  );
}
