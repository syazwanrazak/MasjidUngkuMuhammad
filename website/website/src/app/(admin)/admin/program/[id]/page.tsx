'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { EventForm } from '@/components/admin/EventForm'
import { getEvent, addEvent, updateEvent } from '@/lib/firebase/firestore'
import { Timestamp } from 'firebase/firestore'
import type { MasjidEvent } from '@/types'

export default function AdminEventEditPage() {
  const params = useParams()
  const router = useRouter()
  const isNew = params.id === 'baru'
  const [event, setEvent] = useState<MasjidEvent | null>(null)
  const [loading, setLoading] = useState(!isNew)

  useEffect(() => {
    if (isNew) return
    if (typeof params.id !== 'string') return
    getEvent(params.id)
      .then(ev => { if (!ev) router.push('/admin/program'); else setEvent(ev) })
      .catch(() => router.push('/admin/program'))
      .finally(() => setLoading(false))
  }, [params.id, isNew, router])

  async function handleSubmit(data: Omit<MasjidEvent, 'id' | 'createdAt'>) {
    if (isNew) {
      await addEvent({ ...data, createdAt: Timestamp.now() })
    } else if (event) {
      await updateEvent(event.id, data)
    }
    router.push('/admin/program')
  }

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

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '32px' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : (
          <EventForm
            initial={event ?? undefined}
            onSubmit={handleSubmit}
            submitLabel={isNew ? 'Cipta Acara' : 'Simpan Perubahan'}
          />
        )}
      </div>
    </div>
  )
}
