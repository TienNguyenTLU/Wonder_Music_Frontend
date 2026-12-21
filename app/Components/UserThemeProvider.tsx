"use client"

import { createContext, useContext, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { APPEARANCE_STORAGE_KEY, parseAppearancePreferences, type AppearancePreferences } from "../lib/appearancePreferences.mjs"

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
  const appearanceSnapshot = useSyncExternalStore(
    subscribeToAppearance,
    getAppearanceSnapshot,
    getServerAppearanceSnapshot,
  )
  const appearance = parseAppearancePreferences(appearanceSnapshot)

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

  const style: ThemeVariables = {
    "--user-primary": "#f16b42",
    "--user-background": "#090a0d",
    "--user-surface": "#121419",
    "--user-surface-elevated": "rgba(255, 255, 255, 0.035)",
    "--user-surface-hover": "rgba(255, 255, 255, 0.075)",
    "--user-text": "#f3f1ee",
    "--user-text-muted": "rgba(243, 241, 238, 0.62)",
    "--user-text-subtle": "rgba(243, 241, 238, 0.42)",
    "--user-border": "rgba(255, 255, 255, 0.09)",
  }
  const contextValue: UserAppearanceContextValue = {
    ...appearance,
    primaryColor: "#f16b42",
    updateAccentColor,
    updateColorMode,
  }

  return (
    <UserAppearanceContext.Provider value={contextValue}>
      <div className="user-theme min-h-screen" data-color-mode="dark" style={style}>
        {children}
      </div>
    </UserAppearanceContext.Provider>
  )
}
