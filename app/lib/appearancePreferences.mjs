export const APPEARANCE_STORAGE_KEY = "wondermusic-appearance"

export function parseAppearancePreferences(value) {
  const defaults = { accentColor: null, colorMode: "dark" }
  if (!value) return defaults

  try {
    const stored = JSON.parse(value)
    return {
      accentColor: typeof stored?.accentColor === "string" && /^#[0-9a-f]{6}$/i.test(stored.accentColor)
        ? stored.accentColor
        : null,
      colorMode: stored?.colorMode === "light" ? "light" : "dark",
    }
  } catch {
    return defaults
  }
}
