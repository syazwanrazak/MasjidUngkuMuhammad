// Serves firebase-messaging-sw.js dynamically so Firebase env vars are injected at request time.
// Next.js can't embed NEXT_PUBLIC_* vars into static files in public/.
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export function GET() {
  const config = JSON.stringify({
    apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  })

  const sw = `
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-messaging-compat.js');

firebase.initializeApp(${config});
const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const n    = payload.notification ?? {};
  const data = payload.data ?? {};
  const link = data.url ?? payload.fcmOptions?.link ?? '/';

  return self.registration.showNotification(n.title ?? 'Masjid Al-Itisam', {
    body:     n.body ?? '',
    icon:     '/logo.png',
    badge:    '/logo.png',
    tag:      'masjid-push',
    renotify: true,
    vibrate:  [180, 80, 180],
    data:     { url: link },
  });
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.url ?? '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
`.trim()

  return new NextResponse(sw, {
    headers: {
      'Content-Type': 'application/javascript',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'no-store',
    },
  })
}
