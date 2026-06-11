import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'
import { getFunctions, httpsCallable, type Functions } from 'firebase/functions'

export const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// ── Username → internal Firebase Auth email ──────────────────
// Firebase Auth requires an email, but we want username-based login.
// We derive a synthetic email that users never see.
// The domain doesn't need to exist — it's purely internal.
export const ADMIN_AUTH_DOMAIN = 'panel.masjidalitisam'
export const adminAuthEmail = (username: string) =>
  `${username.toLowerCase().trim()}@${ADMIN_AUTH_DOMAIN}`

// Firebase must only initialize in the browser — SSR renders a static shell,
// all data fetching is client-side via useEffect.
function getApp(): FirebaseApp | null {
  if (typeof window === 'undefined') return null
  return getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
}

export const app = getApp()

export const auth      = app ? getAuth(app)                                        : null as unknown as Auth
export const db        = app ? getFirestore(app)                                   : null as unknown as Firestore
export const storage   = app ? getStorage(app)                                     : null as unknown as FirebaseStorage
export const functions = app ? getFunctions(app, 'asia-southeast1')                : null as unknown as Functions

/** Call the resetAdminPassword Cloud Function */
export const resetAdminPasswordFn = (uid: string, newPassword: string) =>
  httpsCallable<{ uid: string; newPassword: string }, { success: boolean }>(
    functions,
    'resetAdminPassword',
  )({ uid, newPassword })
