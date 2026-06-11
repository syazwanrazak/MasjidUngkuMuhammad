'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getAllEvents, deleteEvent, updateEvent } from '@/lib/firebase/firestore'
import { formatMalayDate } from '@/lib/utils'
import type { MasjidEvent } from '@/types'

export default function AdminProgramPage() {
  const [events, setEvents] = useState<MasjidEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    getAllEvents().then(setEvents).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm('Padam acara ini?')) return
    setDeleting(id)
    await deleteEvent(id).catch(() => {})
    setDeleting(null)
    load()
  }

  async function handleToggleArchive(ev: MasjidEvent) {
    await updateEvent(ev.id, { archived: !ev.archived }).catch(() => {})
    load()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Program</h1>
        <Link href="/admin/program/baru" className="btn-masjid btn-teal" style={{ padding: '10px 20px', fontSize: 13 }}>
          + Tambah Program
        </Link>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : events.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Tiada program lagi.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tajuk', 'Kategori', 'Tarikh', 'Lokasi', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 500, color: '#111827' }}>{ev.titleMs}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 11, padding: '3px 8px', background: '#f3f4f6', borderRadius: 999, fontWeight: 600, color: '#374151' }}>
                      {ev.category}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>
                    {formatMalayDate(ev.date.toDate())}
                    <div style={{ fontSize: 11, color: '#6b7280' }}>{ev.time}</div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>
                    {ev.lokasi ?? <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600,
                      background: ev.archived ? '#fee2e2' : '#d1fae5',
                      color: ev.archived ? '#b91c1c' : '#065f46',
                    }}>
                      {ev.archived ? 'Arkib' : 'Aktif'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link href={`/admin/program/${ev.id}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none', fontWeight: 600 }}>
                        Edit
                      </Link>
                      <button
                        onClick={() => handleToggleArchive(ev)}
                        style={{ fontSize: 12, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                      >
                        {ev.archived ? 'Aktifkan' : 'Arkibkan'}
                      </button>
                      <button
                        onClick={() => handleDelete(ev.id)}
                        disabled={deleting === ev.id}
                        style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                      >
                        {deleting === ev.id ? '…' : 'Padam'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
