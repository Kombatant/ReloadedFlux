// Browsers only offer notifications to pages served over HTTPS or from localhost.
export const areNotificationsSupported = () =>
  globalThis.isSecureContext === true && "Notification" in globalThis

export const areLargeImagesSupported = () => "image" in Notification.prototype

export const hasNotificationPermission = () =>
  areNotificationsSupported() && Notification.permission === "granted"

/** Must be called from a user gesture. Resolves to whether notifications are allowed. */
export const requestNotificationPermission = async () => {
  if (!areNotificationsSupported()) {
    return false
  }
  return (await Notification.requestPermission()) === "granted"
}

/**
 * Clicks on a service worker notification are handled in
 * public/notification-click.js; `onClick` covers pages without a worker (dev).
 */
export const showBrowserNotification = async ({ title, options }, onClick) => {
  // Mobile browsers only accept notifications from a service worker.
  const registration = await navigator.serviceWorker?.getRegistration()
  if (registration?.active) {
    await registration.showNotification(title, options)
    return
  }

  const notification = new Notification(title, options)
  notification.addEventListener("click", () => {
    notification.close()
    globalThis.focus()
    onClick(options.data)
  })
}
