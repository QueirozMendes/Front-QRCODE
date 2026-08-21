/* QR Flow Web Push service worker */
self.addEventListener("push", (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }

  const title = typeof data.title === "string" ? data.title : "QR Flow"
  const url =
    typeof data.url === "string" && data.url.startsWith("/dashboard")
      ? data.url
      : "/dashboard"

  event.waitUntil(
    self.registration.showNotification(title, {
      body:
        typeof data.body === "string"
          ? data.body
          : "Você recebeu uma nova notificação.",
      icon: "/icon-192.png",
      badge: "/icon-light-32x32.png",
      tag:
        typeof data.tag === "string"
          ? data.tag
          : `qrflow-${Date.now()}`,
      renotify: true,
      data: {
        url,
        notificationId:
          typeof data.notificationId === "string"
            ? data.notificationId
            : null,
      },
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const path =
    typeof event.notification.data?.url === "string" &&
    event.notification.data.url.startsWith("/dashboard")
      ? event.notification.data.url
      : "/dashboard"
  const destination = new URL(path, self.location.origin).href
  const notificationId = event.notification.data?.notificationId

  event.waitUntil(
    Promise.allSettled([
      typeof notificationId === "string"
        ? fetch("/api/notifications", {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "mark_read",
              notificationId,
            }),
          })
        : Promise.resolve(),
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then(async (clients) => {
        for (const client of clients) {
          if (new URL(client.url).origin === self.location.origin) {
            await client.navigate(destination)
            return client.focus()
          }
        }
        return self.clients.openWindow(destination)
        }),
    ])
  )
})