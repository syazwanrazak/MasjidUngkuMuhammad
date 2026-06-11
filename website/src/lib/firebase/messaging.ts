'use client'
// ── Firebase Cloud Messaging — browser only ──────────────────────────────────
import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging'
import { app } from './config'

let _messaging: Messaging | null = null

export function getFirebaseMessaging(): Messaging | null {
  if (typeof window === 'undefined') return null
  if (!app) return null
  if (_messaging) return _messaging
  try {
    _messaging = getMessaging(app)
    return _messaging
  } catch {
    return null
  }
}

/**
 * Requests notification permission and returns an FCM token.
 * Returns null if permission denied or VAPID key missing.
 */
export async function requestAndGetToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null
  if (!('Notification' in window))   return null
  if (Notification.permission === 'denied') return null

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
  if (!vapidKey) {
    console.error('[FCM] NEXT_PUBLIC_FIREBASE_VAPID_KEY is not set')
    return null
  }

  const messaging = getFirebaseMessaging()
  if (!messaging) return null

  try {
    const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    })
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: swReg,
    })
    return token ?? null
  } catch (err) {
    console.error('[FCM] getToken failed:', err)
    return null
  }
}

export { onMessage }
