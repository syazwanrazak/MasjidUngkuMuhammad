'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { EventForm } from '@/components/admin/EventForm'
import { getEvent, addEvent, updateEvent } from '@/lib/firebase/firestore'
import { useAuth } from '@/hooks/useAuth'
import { Timestamp } from 'firebase/firestore'
import type { MasjidEvent } from '@/types'

type NotifStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'skipped'

export default function AdminEventEditPage() {
  const params  = useParams()
  const router  = useRouter()
  const { user } = useAuth()
  const isNew   = params.id === 'baru'

  const [event,       setEvent]       = useState<MasjidEvent | null>(null)
  const [loading,     setLoading]     = useState(!isNew)
  const [saving,      setSaving]      = useState(false)
  const [sendNotif,   setSendNotif]   = useState(true)   // ticked by default for new programs
  const [notifStatus, setNotifStatus] = useState<NotifStatus>('idle')

  useEffect(() => {
    if (isNew) return
    if (typeof params.id !== 'string') return
    getEvent(params.id)
      .then(ev => { if (!ev) router.push('/admin/program'); else setEvent(ev) })
      .catch(() => router.push('/admin/program'))
      .finally(() => setLoading(false))
  }, [params.id, isNew, router])

  async function handleSubmit(data: Omit<MasjidEvent, 'id' | 'createdAt'>) {
    setSaving(true)
    try {
      if (isNew) {
        const newId = await addEvent({ ...data, createdAt: Timestamp.now() })

        // ── Auto push notification for new programs ────────────────
        if (sendNotif && user) {
          setNotifStatus('sending')
          try {
            const token = await user.getIdToken()
            const category = data.subcategory
              ? `${data.category} (${data.subcategory})`
              : data.category
            const res = await fetch('/api/send-notification', {
              method:  'POST',
              headers: {
                'Content-Type':  'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                title: `Program Baru: ${data.titleMs}`,
                body:  `${category} · ${data.time}`,
                url:   `/program/${newId}`,
              }),
            })
            setNotifStatus(res.ok ? 'sent' : 'failed')
          } catch {
            setNotifStatus('failed')
          }
          // Brief pause so admin sees the status before redirect
          await new Promise(r => setTimeout(r, 1400))
        } else {
          setNotifStatus('skipped')
        }
      } else if (event) {
        await updateEvent(event.id, data)
      }

      router.push('/admin/program')
    } finally {
      setSaving(false)
    }
  }

  const notifBanner: Record<NotifStatus, { bg: string; color: string; icon: string; text: string } | null> = {
    idle:    null,
    skipped: null,
    sending: { bg: '#fef9c3', color: '#854d0e', icon: '📡', text: 'Menghantar notifikasi push…' },
    sent:    { bg: '#dcfce7', color: '#15803d', icon: '✅', text: 'Notifikasi berjaya dihantar kepada semua pelanggan!' },
    failed:  { bg: '#fee2e2', color: '#b91c1c', icon: '⚠️', text: 'Program disimpan, tetapi notifikasi gagal dihantar.' },
  }

  const banner = notifBanner[notifStatus]

  return (
    <div>
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href="/admin/program" style={{ fontSize: 13, color: '#6b7280', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 8H3M7 4l-4 4 4 4" /></svg>
          Kembali
        </Link>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          {isNew ? 'Tambah Program Baru' : 'Edit Program'}
        </h1>
      </div>

      {/* ── Notif status banner ── */}
      {banner && (
        <div style={{
          marginBottom: 20, padding: '12px 18px',
          background: banner.bg, color: banner.color,
          borderRadius: 6, fontSize: 14, fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 10,
          border: `1px solid ${banner.color}33`,
        }}>
          <span style={{ fontSize: 18 }}>{banner.icon}</span>
          {banner.text}
        </div>
      )}

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '32px' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : (
          <>
            <EventForm
              initial={event ?? undefined}
              onSubmit={handleSubmit}
              submitLabel={saving
                ? (notifStatus === 'sending' ? 'Menghantar notifikasi…' : 'Menyimpan…')
                : (isNew ? 'Cipta Acara' : 'Simpan Perubahan')
              }
              disabled={saving}
            />

            {/* ── Push notification toggle (new programs only) ── */}
            {isNew && (
              <div style={{
                marginTop: 24, paddingTop: 20,
                borderTop: '1px solid #f3f4f6',
                display: 'flex', alignItems: 'flex-start', gap: 12,
              }}>
                <label style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  cursor: 'pointer', padding: '12px 16px',
                  border: `1.5px solid ${sendNotif ? 'var(--c-teal)' : '#e5e7eb'}`,
                  borderRadius: 6,
                  background: sendNotif ? 'rgba(31,58,61,0.04)' : '#f9fafb',
                  transition: 'all 0.15s', flex: 1,
                }}>
                  <input
                    type="checkbox"
                    checked={sendNotif}
                    onChange={e => setSendNotif(e.target.checked)}
                    style={{ width: 16, height: 16, marginTop: 2, accentColor: 'var(--c-teal)', flexShrink: 0 }}
                  />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-ink)' }}>
                      🔔 Hantar notifikasi push kepada pelanggan
                    </div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2, lineHeight: 1.5 }}>
                      Semua pengguna yang telah mendayakan notifikasi akan menerima amaran program baharu ini secara automatik.
                    </div>
                  </div>
                </label>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
