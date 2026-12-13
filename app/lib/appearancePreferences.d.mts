export const APPEARANCE_STORAGE_KEY: string

export type AppearancePreferences = {
  accentColor: string | null
  colorMode: "light" | "dark"
}

export function parseAppearancePreferences(value: string | null): AppearancePreferences
