"use client"

import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { toast } from "sonner"
import { themeApi } from "../axios/axios"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import type { ThemeColor } from "../types"

const defaultColors = {
  PRIMARY: "#F16B42",
  BACKGROUND: "#0B0908",
  SURFACE: "#17120F",
}

type ThemeVariables = CSSProperties & {
  "--user-primary": string
  "--user-background": string
  "--user-surface": string
}

export default function UserThemeProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState(defaultColors)

  useEffect(() => {
    let cancelled = false
    let loading = false
    let reportedError = false
    const refresh = () => {
      if (cancelled || loading || document.hidden) return
      loading = true
      themeApi.userColors()
        .then((items: ThemeColor[]) => {
          if (cancelled) return
          setColors((current) => {
            const next = items.reduce((colors, item) => {
              if (item.colorKey) colors[item.colorKey] = item.hex
              return colors
            }, { ...current })
            return next.PRIMARY === current.PRIMARY
              && next.BACKGROUND === current.BACKGROUND
              && next.SURFACE === current.SURFACE
              ? current
              : next
          })
          reportedError = false
        })
        .catch(() => {
          if (!cancelled && !reportedError) {
            toast.error("Website colors could not be refreshed; the last saved colors remain active.")
            reportedError = true
          }
        })
        .finally(() => { loading = false })
    }
    const unsubscribe = subscribeToAdminLiveUpdates("theme", refresh)
    const onVisibilityChange = () => { if (!document.hidden) refresh() }
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", onVisibilityChange)
    const interval = window.setInterval(refresh, 10000)
    refresh()
    return () => {
      cancelled = true
      window.clearInterval(interval)
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      unsubscribe()
    }
  }, [])

  const style: ThemeVariables = {
    "--user-primary": colors.PRIMARY,
    "--user-background": colors.BACKGROUND,
    "--user-surface": colors.SURFACE,
  }

  return <div className="user-theme min-h-screen" style={style}>{children}</div>
}
