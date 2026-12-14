export type AdminLiveUpdate = "theme" | "notifications" | "genres" | "playlists"

const channelName = "wonder-music-admin-live-updates"
const eventName = "wonder-music-admin-live-update"
let sharedChannel: BroadcastChannel | null = null

function getSharedChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null
  if (sharedChannel === null) sharedChannel = new BroadcastChannel(channelName)
  return sharedChannel
}

function isUpdate(value: unknown, type: AdminLiveUpdate): boolean {
  return typeof value === "object" && value !== null && "type" in value && value.type === type
}

export function publishAdminLiveUpdate(type: AdminLiveUpdate) {
  if (typeof window === "undefined") return
  const message = { type, updatedAt: Date.now() }
  window.dispatchEvent(new CustomEvent(eventName, { detail: message }))
  getSharedChannel()?.postMessage(message)
}

export function subscribeToAdminLiveUpdates(type: AdminLiveUpdate, callback: () => void) {
  if (typeof window === "undefined") return () => undefined

  const onWindowUpdate = (event: Event) => {
    if (isUpdate((event as CustomEvent<unknown>).detail, type)) callback()
  }
  const channel = getSharedChannel()
  const onMessage = (event: MessageEvent<unknown>) => {
    if (isUpdate(event.data, type)) callback()
  }
  channel?.addEventListener("message", onMessage)
  window.addEventListener(eventName, onWindowUpdate)

  return () => {
    window.removeEventListener(eventName, onWindowUpdate)
    channel?.removeEventListener("message", onMessage)
  }
}
