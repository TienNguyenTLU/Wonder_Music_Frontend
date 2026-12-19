import assert from "node:assert/strict"
import test from "node:test"
import axiosClient from "../app/axios/axios.ts"

test("FormData stays multipart and leaves its boundary to the browser", async () => {
  const originalAdapter = axiosClient.defaults.adapter
  let request
  axiosClient.defaults.adapter = async (config) => {
    request = config
    return {
      data: {},
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    }
  }

  try {
    const formData = new FormData()
    formData.append("cover", new Blob(["image"]), "cover.png")
    await axiosClient.post("/api/playlists", formData)

    assert.ok(request.data instanceof FormData)
    assert.equal(request.headers.get("Content-Type"), undefined)
  } finally {
    axiosClient.defaults.adapter = originalAdapter
  }
})
