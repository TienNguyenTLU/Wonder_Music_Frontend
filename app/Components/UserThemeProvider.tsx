"use client"

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { toast } from "sonner"
import { themeApi } from "../axios/axios"
import { APPEARANCE_STORAGE_KEY, parseAppearancePreferences, type AppearancePreferences } from "../lib/appearancePreferences.mjs"
import { subscribeToAdminLiveUpdates } from "../lib/adminLiveUpdates"
import type { PageResponse, ThemeColor } from "../types"

const defaultColors = {
  PRIMARY: "#F16B42",
  BACKGROUND: "#0B0908",
  SURFACE: "#17120F",
}

type ThemeVariables = CSSProperties & {
  "--user-primary": string
  "--user-background": string
  "--user-surface": string
  "--user-surface-elevated": string
  "--user-surface-hover": string
  "--user-text": string
  "--user-text-muted": string
  "--user-text-subtle": string
  "--user-border": string
}

type UserAppearanceContextValue = AppearancePreferences & {
  primaryColor: string
  updateAccentColor: (accentColor: string | null) => void
  updateColorMode: (colorMode: AppearancePreferences["colorMode"]) => void
}

const UserAppearanceContext = createContext<UserAppearanceContextValue | null>(null)
const APPEARANCE_CHANGE_EVENT = "wondermusic:appearance-change"

function subscribeToAppearance(listener: () => void) {
  window.addEventListener(APPEARANCE_CHANGE_EVENT, listener)
  window.addEventListener("storage", listener)
  return () => {
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, listener)
    window.removeEventListener("storage", listener)
  }
}

function getAppearanceSnapshot() {
  return localStorage.getItem(APPEARANCE_STORAGE_KEY) ?? ""
}

function getServerAppearanceSnapshot() {
  return ""
}

export function useUserAppearance() {
  const appearance = useContext(UserAppearanceContext)
  if (!appearance) throw new Error("useUserAppearance must be used within UserThemeProvider")
  return appearance
}

export default function UserThemeProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState(defaultColors)
  const appearanceSnapshot = useSyncExternalStore(
    subscribeToAppearance,
    getAppearanceSnapshot,
    getServerAppearanceSnapshot,
  )
  const appearance = parseAppearancePreferences(appearanceSnapshot)

  useEffect(() => {
    let cancelled = false
    let loading = false
    let reportedError = false
    const refresh = () => {
      if (cancelled || loading || document.hidden) return
      loading = true
      themeApi.userColors()
        .then((response: PageResponse<ThemeColor>) => {
          if (cancelled) return
          setColors((current) => {
            const next = response.content.reduce((colors, item) => {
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

  function saveAppearance(next: AppearancePreferences) {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(APPEARANCE_CHANGE_EVENT))
  }

  function updateAccentColor(accentColor: string | null) {
    if (accentColor !== null && !/^#[0-9a-f]{6}$/i.test(accentColor)) {
      throw new Error("Choose a valid six-digit hex color")
    }
    saveAppearance({ ...appearance, accentColor })
  }

  function updateColorMode(colorMode: AppearancePreferences["colorMode"]) {
    saveAppearance({ ...appearance, colorMode })
  }

  const isLight = appearance.colorMode === "light"
  const style: ThemeVariables = {
    "--user-primary": appearance.accentColor ?? colors.PRIMARY,
    "--user-background": isLight ? "#f5f2ee" : colors.BACKGROUND,
    "--user-surface": isLight ? "#ffffff" : colors.SURFACE,
    "--user-surface-elevated": isLight ? "rgba(24, 20, 18, 0.035)" : "rgba(255, 255, 255, 0.04)",
    "--user-surface-hover": isLight ? "rgba(24, 20, 18, 0.07)" : "rgba(255, 255, 255, 0.08)",
    "--user-text": isLight ? "#181412" : "#f3f1ee",
    "--user-text-muted": isLight ? "rgba(24, 20, 18, 0.65)" : "rgba(243, 241, 238, 0.62)",
    "--user-text-subtle": isLight ? "rgba(24, 20, 18, 0.45)" : "rgba(243, 241, 238, 0.42)",
    "--user-border": isLight ? "rgba(24, 20, 18, 0.11)" : "rgba(255, 255, 255, 0.09)",
  }
  const contextValue: UserAppearanceContextValue = {
    ...appearance,
    primaryColor: appearance.accentColor ?? colors.PRIMARY,
    updateAccentColor,
    updateColorMode,
  }

  return (
    <UserAppearanceContext.Provider value={contextValue}>
      <div className="user-theme min-h-screen" data-color-mode={appearance.colorMode} style={style}>
        {children}
      </div>
    </UserAppearanceContext.Provider>
  )
}
