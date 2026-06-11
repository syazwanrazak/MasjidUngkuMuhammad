'use client'
import { useState, useEffect, useCallback } from 'react'
import { saveFcmToken, deleteFcmToken } from '@/lib/firebase/firestore'
import { requestAndGetToken } from '@/lib/firebase/messaging'

export type NotifStatus =
  | 'idle'         // not yet asked
  | 'loading'      // waiting for permission / token
  | 'granted'      // subscribed
  | 'denied'       // user blocked
  | 'unsupported'  // browser does not support push
  | 'error'        // getToken failed (VAPID key issue, network, etc.)

const STORAGE_KEY = 'masjid_fcm_token'

export function usePushNotification() {
  const [status, setStatus]  = useState<NotifStatus>('idle')
  const [token,  setToken]   = useState<string | null>(null)

  // Restore state from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setStatus('unsupported')
      return
    }
    if (Notification.permission === 'denied') {
      setStatus('denied')
      return
    }
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && Notification.permission === 'granted') {
      setStatus('granted')
      setToken(saved)
    }
  }, [])

  const subscribe = useCallback(async () => {
    if (status === 'loading') return
    setStatus('loading')

    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setStatus('denied')
        return
      }

      const fcmToken = await requestAndGetToken()
      if (!fcmToken) {
        setStatus('error')
        return
      }

      await saveFcmToken(fcmToken)
      localStorage.setItem(STORAGE_KEY, fcmToken)
      setToken(fcmToken)
      setStatus('granted')
    } catch (err) {
      console.error('[Push] Subscribe error:', err)
      setStatus('error')
    }
  }, [status])

  const unsubscribe = useCallback(async () => {
    if (!token) return
    try {
      await deleteFcmToken(token)
      localStorage.removeItem(STORAGE_KEY)
      setToken(null)
      setStatus('idle')
    } catch (err) {
      console.error('[Push] Unsubscribe error:', err)
    }
  }, [token])

  return { status, subscribe, unsubscribe }
}
