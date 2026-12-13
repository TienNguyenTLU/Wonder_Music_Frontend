import assert from "node:assert/strict"
import test from "node:test"
import { genreGradient } from "../app/lib/genreGradient.mjs"

test("genre gradients stay stable for a genre and vary across genres", () => {
  assert.equal(genreGradient("Pop"), genreGradient("Pop"))
  assert.notEqual(genreGradient("Pop"), genreGradient("Rock"))
  assert.match(genreGradient("Pop"), /^linear-gradient\(/)
})
