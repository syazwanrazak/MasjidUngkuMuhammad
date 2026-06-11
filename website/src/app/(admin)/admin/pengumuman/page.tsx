'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getAllAnnouncements, deleteAnnouncement } from '@/lib/firebase/firestore'
import { formatMalayDate } from '@/lib/utils'
import type { Announcement } from '@/types'

const TYPE_STYLE: Record<string, { bg: string; color: string }> = {
  Penting:    { bg: '#fef3c7', color: '#92400e' },
  Notis:      { bg: '#dbeafe', color: '#1e40af' },
  'Kemas Kini': { bg: '#d1fae5', color: '#065f46' },
}

export default function AdminPengumumanPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    getAllAnnouncements().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm('Padam pengumuman ini?')) return
    setDeleting(id)
    await deleteAnnouncement(id).catch(() => {})
    setDeleting(null)
    load()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Pengumuman</h1>
        <Link href="/admin/pengumuman/baru" className="btn-masjid btn-teal" style={{ padding: '10px 20px', fontSize: 13 }}>
          + Tulis Pengumuman
        </Link>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Tiada pengumuman lagi.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tajuk', 'Jenis', 'Dijadual', 'Dipin', 'Tindakan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const ts = TYPE_STYLE[item.type] ?? { bg: '#f3f4f6', color: '#374151' }
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 500, color: '#111827', maxWidth: 300 }}>
                      {item.title}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600, background: ts.bg, color: ts.color }}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151' }}>
                      {formatMalayDate(item.scheduledAt.toDate())}
                      <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                        {item.scheduledAt.toDate().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {item.pinned ? <span style={{ color: '#92400e' }}>📌 Ya</span> : <span style={{ color: '#6b7280' }}>—</span>}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <Link href={`/admin/pengumuman/${item.id}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none', fontWeight: 600 }}>Edit</Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deleting === item.id}
                          style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                        >
                          {deleting === item.id ? '…' : 'Padam'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
