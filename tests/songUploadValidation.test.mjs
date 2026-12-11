import assert from "node:assert/strict"
import test from "node:test"
import { audioFileSchema, imageFileSchema } from "../app/lib/songUploadValidation.ts"

globalThis.FileList = class FileList extends Array {}

test("empty cover selections return a validation error instead of throwing", () => {
  for (const files of [new FileList(), undefined]) {
    let result
    assert.doesNotThrow(() => { result = imageFileSchema.safeParse(files) })
    assert.equal(result.success, false)
    assert.ok(result.error.issues.some((issue) => issue.message === "Cover is required"))
  }
})

test("empty audio selections return a validation error instead of throwing", () => {
  let result
  assert.doesNotThrow(() => { result = audioFileSchema.safeParse(new FileList()) })
  assert.equal(result.success, false)
  assert.ok(result.error.issues.some((issue) => issue.message === "Audio file is required"))
})

test("selected file metadata is still validated", () => {
  assert.equal(imageFileSchema.safeParse(new FileList({ type: "image/png", size: 100 })).success, true)
  assert.equal(imageFileSchema.safeParse(new FileList({ type: "text/plain", size: 100 })).success, false)
  assert.equal(audioFileSchema.safeParse(new FileList({ name: "track.mp3", size: 100 })).success, true)
  assert.equal(audioFileSchema.safeParse(new FileList({ name: "track.wav", size: 100 })).success, false)
})
