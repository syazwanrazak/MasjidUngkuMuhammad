'use client'
import { useState, useEffect } from 'react'
import { getAllKariah, deleteKariah } from '@/lib/firebase/firestore'
import type { Kariah } from '@/types'

function fmt(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminKariahPage() {
  const [items, setItems]     = useState<Kariah[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try { setItems(await getAllKariah()) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleDelete(uid: string, nama: string) {
    if (!confirm(`Padam akaun kariah ${nama}? Tindakan ini tidak boleh diundur.`)) return
    setDeleting(uid)
    try {
      await deleteKariah(uid)
      setItems(prev => prev.filter(i => i.uid !== uid))
    } finally {
      setDeleting(null)
    }
  }

  const filtered = items.filter(i =>
    i.nama.toLowerCase().includes(search.toLowerCase()) ||
    i.noKP.includes(search) ||
    i.telefon.includes(search) ||
    i.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
            Ahli Kariah
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
            {loading ? '—' : `${items.length} ahli berdaftar`}
          </p>
        </div>
        <input
          type="search"
          placeholder="Cari nama, IC, telefon, e-mel…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: '9px 14px', fontSize: 13, borderRadius: 6,
            border: '1px solid #d1d5db', width: 280, outline: 'none',
          }}
        />
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Memuatkan…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
            {search ? 'Tiada hasil carian.' : 'Tiada ahli kariah.'}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Nama / IC', 'Jantina', 'Hubungi', 'Alamat', 'Daftar', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.uid} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{item.nama}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace', marginTop: 2 }}>{item.noKP}</div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151', textTransform: 'capitalize' }}>
                    {item.jantina}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <a href={`tel:${item.telefon}`} style={{ display: 'block', fontSize: 13, color: 'var(--c-teal)', textDecoration: 'none' }}>{item.telefon}</a>
                    <a href={`mailto:${item.email}`} style={{ fontSize: 12, color: '#6b7280', textDecoration: 'none' }}>{item.email}</a>
                  </td>
                  <td style={{ padding: '14px 16px', maxWidth: 200 }}>
                    <p style={{ fontSize: 12, color: '#6b7280', margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{item.alamat}</p>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap' }}>
                    {fmt(item.createdAt)}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button
                      onClick={() => handleDelete(item.uid, item.nama)}
                      disabled={deleting === item.uid}
                      style={{ padding: '5px 12px', fontSize: 12, fontWeight: 500, border: '1px solid #fecaca', background: '#fff', color: '#dc2626', borderRadius: 4, cursor: 'pointer' }}
                    >
                      {deleting === item.uid ? '…' : 'Padam'}
                    </button>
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
