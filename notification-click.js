// Imported by the generated service worker (see workbox.importScripts in
// vite.config.js). Brings ReloadedFlux to the front when a feed notification is
// clicked and tells it which feed or entry to open.
globalThis.addEventListener("notificationclick", (event) => {
  const { data } = event.notification
  if (!data?.path) {
    return
  }

  event.notification.close()

  const open = async () => {
    const { scope } = globalThis.registration
    const windows = await globalThis.clients.matchAll({ includeUncontrolled: true, type: "window" })
    // Most recently focused first
    const client = windows.find(({ url }) => url.startsWith(scope))

    if (client) {
      client.postMessage({ type: "reloadedflux:notification-click", target: data })
      await client.focus()
    } else {
      await globalThis.clients.openWindow(new URL(data.path.slice(1), scope))
    }
  }

  event.waitUntil(open())
})
