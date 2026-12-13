import test from "node:test"
import assert from "node:assert/strict"
import { parseAppearancePreferences } from "../app/lib/appearancePreferences.mjs"

test("appearance preferences accept a valid accent and light mode", () => {
  assert.deepEqual(parseAppearancePreferences('{"accentColor":"#aabbcc","colorMode":"light"}'), {
    accentColor: "#aabbcc",
    colorMode: "light",
  })
})

test("invalid or missing preferences fall back safely", () => {
  assert.deepEqual(parseAppearancePreferences("not-json"), { accentColor: null, colorMode: "dark" })
  assert.deepEqual(parseAppearancePreferences('{"accentColor":"red","colorMode":"unsupported"}'), {
    accentColor: null,
    colorMode: "dark",
  })
})
