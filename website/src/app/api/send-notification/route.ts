// ── POST /api/send-notification ──────────────────────────────────────────────
// Send a push notification to all FCM subscribers.
// Only callable by authenticated admins.
import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase/admin'
import { getApps, initializeApp, cert } from 'firebase-admin/app'
import { getMessaging } from 'firebase-admin/messaging'

function getAdminApp() {
  if (getApps().length) return getApps()[0]
  return initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_ADMIN_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!,
      privateKey:  (process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    }),
  })
}

export async function POST(req: NextRequest) {
  // ── Auth check ──────────────────────────────────────────────
  const authHeader = req.headers.get('Authorization') ?? ''
  const idToken = authHeader.replace('Bearer ', '').trim()
  if (!idToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { getAuth } = await import('firebase-admin/auth')
    const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken)

    // Check Firestore admins collection
    const adminDoc = await getAdminDb().collection('admins').doc(decoded.uid).get()
    if (!adminDoc.exists) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  // ── Parse body ──────────────────────────────────────────────
  const { title, body, url } = await req.json() as {
    title: string
    body:  string
    url?:  string
  }

  if (!title || !body) {
    return NextResponse.json({ error: 'title and body required' }, { status: 400 })
  }

  // ── Get all FCM tokens ──────────────────────────────────────
  const db   = getAdminDb()
  const snap = await db.collection('fcm_tokens').get()
  const tokens = snap.docs.map(d => d.data().token as string).filter(Boolean)

  if (tokens.length === 0) {
    return NextResponse.json({ sent: 0, failed: 0, message: 'No subscribers' })
  }

  // ── Send multicast ──────────────────────────────────────────
  const messaging = getMessaging(getAdminApp())

  // FCM only allows 500 tokens per multicast call
  const CHUNK = 500
  let successCount = 0
  let failureCount = 0
  const staleTokens: string[] = []

  for (let i = 0; i < tokens.length; i += CHUNK) {
    const chunk = tokens.slice(i, i + CHUNK)
    const result = await messaging.sendEachForMulticast({
      tokens: chunk,
      notification: { title, body },
      data: { url: url ?? '/' },
      webpush: {
        notification: {
          icon:  '/icon.png',
          badge: '/icon.png',
          requireInteraction: false,
        },
        fcmOptions: { link: url ?? '/' },
      },
    })

    successCount += result.successCount
    failureCount += result.failureCount

    // Collect stale/invalid tokens for cleanup
    result.responses.forEach((r, idx) => {
      if (!r.success && (
        r.error?.code === 'messaging/registration-token-not-registered' ||
        r.error?.code === 'messaging/invalid-registration-token'
      )) {
        staleTokens.push(chunk[idx])
      }
    })
  }

  // ── Clean up invalid tokens ─────────────────────────────────
  if (staleTokens.length > 0) {
    const batch = db.batch()
    staleTokens.forEach(t => batch.delete(db.collection('fcm_tokens').doc(t)))
    await batch.commit()
  }

  return NextResponse.json({
    sent:    successCount,
    failed:  failureCount,
    cleaned: staleTokens.length,
    total:   tokens.length,
  })
}
