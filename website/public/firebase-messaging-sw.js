// ── Masjid Al-Itisam · Web Push Service Worker ──────────────────────────────
// Runs in background to display push notifications even when tab is closed.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(clients.claim()))

// Handle incoming push messages from FCM
self.addEventListener('push', event => {
  if (!event.data) return

  let payload
  try {
    payload = event.data.json()
  } catch {
    payload = { notification: { title: 'Masjid Al-Itisam', body: event.data.text() } }
  }

  const n    = payload.notification ?? {}
  const data = payload.data ?? {}
  // FCM puts click link in data.url or fcmOptions.link
  const link = data.url ?? payload.fcmOptions?.link ?? '/'

  event.waitUntil(
    self.registration.showNotification(n.title ?? 'Masjid Al-Itisam', {
      body:     n.body ?? '',
      icon:     '/logo.png',
      badge:    '/logo.png',
      tag:      'masjid-push',
      renotify: true,
      vibrate:  [180, 80, 180],
      data:     { url: link },
    })
  )
})

// Open/focus the site when notification is clicked
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = event.notification.data?.url ?? '/'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      // Focus first existing window if any
      for (const client of list) {
        if ('focus' in client) return client.focus()
      }
      return clients.openWindow(url)
    })
  )
})
