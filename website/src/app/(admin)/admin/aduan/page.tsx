'use client'
import { Fragment, useState, useEffect } from 'react'
import { getAllAduan, updateAduan, deleteAduan } from '@/lib/firebase/firestore'
import type { Aduan, AduanJenis, AduanStatus } from '@/types'

const JENIS_LABEL: Record<AduanJenis, string> = {
  aduan: '📣 Aduan',
  cadangan: '💡 Cadangan',
}

const STATUS_LABEL: Record<AduanStatus, string> = {
  baru: 'Baru',
  diproses: 'Diproses',
  selesai: 'Selesai',
}

const STATUS_STYLE: Record<AduanStatus, React.CSSProperties> = {
  baru:     { background: '#fef9c3', color: '#854d0e' },
  diproses: { background: '#dbeafe', color: '#1d4ed8' },
  selesai:  { background: '#dcfce7', color: '#15803d' },
}

type Filter = 'semua' | AduanStatus | AduanJenis

function fmt(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleString('ms-MY', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function AdminAduanPage() {
  const [items, setItems] = useState<Aduan[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<AduanStatus | 'semua'>('semua')
  const [jenisFilter, setJenisFilter] = useState<AduanJenis | 'semua'>('semua')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [catatan, setCatatan] = useState('')
  const [saving, setSaving] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try { setItems(await getAllAduan()) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function setStatus(item: Aduan, status: AduanStatus) {
    setUpdating(item.id)
    try {
      await updateAduan(item.id, { status })
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, status } : i))
    } finally {
      setUpdating(null)
    }
  }

  async function saveCatatan(item: Aduan) {
    setSaving(true)
    try {
      await updateAduan(item.id, { catatanAdmin: catatan })
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, catatanAdmin: catatan } : i))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam rekod ini? Tindakan ini tidak boleh diundur.')) return
    setDeleting(id)
    try {
      await deleteAduan(id)
      setItems(prev => prev.filter(i => i.id !== id))
      if (expanded === id) setExpanded(null)
    } finally {
      setDeleting(null)
    }
  }

  function toggleExpand(id: string, catatanValue: string) {
    if (expanded === id) {
      setExpanded(null)
    } else {
      setExpanded(id)
      setCatatan(catatanValue ?? '')
    }
  }

  const filtered = items.filter(i => {
    const statusOk = statusFilter === 'semua' || i.status === statusFilter
    const jenisOk = jenisFilter === 'semua' || i.jenis === jenisFilter
    return statusOk && jenisOk
  })

  const counts = {
    semua: items.length,
    baru: items.filter(i => i.status === 'baru').length,
    diproses: items.filter(i => i.status === 'diproses').length,
    selesai: items.filter(i => i.status === 'selesai').length,
    aduan: items.filter(i => i.jenis === 'aduan').length,
    cadangan: items.filter(i => i.jenis === 'cadangan').length,
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          Aduan &amp; Cadangan
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
          Semak dan urus maklum balas daripada jemaah.
        </p>
      </div>

      {/* ── SUMMARY STATS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Jumlah', value: counts.semua, color: '#6b7280' },
          { label: 'Baru', value: counts.baru, color: '#854d0e' },
          { label: 'Diproses', value: counts.diproses, color: '#1d4ed8' },
          { label: 'Selesai', value: counts.selesai, color: '#15803d' },
          { label: 'Aduan', value: counts.aduan, color: 'var(--c-teal)' },
          { label: 'Cadangan', value: counts.cadangan, color: 'var(--c-brass)' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8,
            padding: '16px 20px', borderLeft: `3px solid ${s.color}`,
          }}>
            <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: s.color }}>
              {loading ? '—' : s.value}
            </div>
          </div>
        ))}
      </div>

      {/* ── FILTERS ── */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {([
            { key: 'semua', label: 'Semua Status' },
            { key: 'baru', label: 'Baru' },
            { key: 'diproses', label: 'Diproses' },
            { key: 'selesai', label: 'Selesai' },
          ] as { key: AduanStatus | 'semua'; label: string }[]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              style={{
                padding: '7px 14px', fontSize: 12, fontWeight: 500, borderRadius: 999, border: 'none', cursor: 'pointer',
                background: statusFilter === tab.key ? 'var(--c-teal)' : '#f3f4f6',
                color: statusFilter === tab.key ? 'var(--c-cream)' : '#374151',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 28, background: '#e5e7eb' }} />

        <div style={{ display: 'flex', gap: 8 }}>
          {([
            { key: 'semua', label: 'Semua Jenis' },
            { key: 'aduan', label: '📣 Aduan' },
            { key: 'cadangan', label: '💡 Cadangan' },
          ] as { key: AduanJenis | 'semua'; label: string }[]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setJenisFilter(tab.key)}
              style={{
                padding: '7px 14px', fontSize: 12, fontWeight: 500, borderRadius: 999, border: 'none', cursor: 'pointer',
                background: jenisFilter === tab.key ? 'var(--c-brass)' : '#f3f4f6',
                color: jenisFilter === tab.key ? '#fff' : '#374151',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── TABLE ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
            Tiada rekod ditemui.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tarikh Hantar', 'Jenis', 'Penghantar', 'Ringkasan', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <Fragment key={item.id}>
                  <tr style={{ borderBottom: '1px solid #f3f4f6', background: expanded === item.id ? '#f9fafb' : 'transparent' }}>
                    {/* Date */}
                    <td style={{ padding: '14px 16px', fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {fmt(item.createdAt)}
                    </td>

                    {/* Jenis */}
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                        background: item.jenis === 'aduan' ? '#fee2e2' : '#fef9c3',
                        color: item.jenis === 'aduan' ? '#b91c1c' : '#854d0e',
                      }}>
                        {JENIS_LABEL[item.jenis]}
                      </span>
                    </td>

                    {/* Penghantar */}
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
                        {item.nama || <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>Tanpa nama</span>}
                      </div>
                      {item.telefon && (
                        <a href={`tel:${item.telefon}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none' }}>{item.telefon}</a>
                      )}
                      {item.email && (
                        <a href={`mailto:${item.email}`} style={{ display: 'block', fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none' }}>{item.email}</a>
                      )}
                    </td>

                    {/* Ringkasan */}
                    <td style={{ padding: '14px 16px', maxWidth: 280 }}>
                      <p style={{ fontSize: 13, color: '#374151', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.mesej}
                      </p>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, ...STATUS_STYLE[item.status] }}>
                        {STATUS_LABEL[item.status]}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {item.status !== 'diproses' && (
                          <button
                            onClick={() => setStatus(item, 'diproses')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' }}
                          >
                            {updating === item.id ? '…' : 'Proses'}
                          </button>
                        )}
                        {item.status !== 'selesai' && (
                          <button
                            onClick={() => setStatus(item, 'selesai')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }}
                          >
                            {updating === item.id ? '…' : 'Selesai'}
                          </button>
                        )}
                        {item.status !== 'baru' && (
                          <button
                            onClick={() => setStatus(item, 'baru')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}
                          >
                            Semula
                          </button>
                        )}
                        <button onClick={() => toggleExpand(item.id, item.catatanAdmin ?? '')} style={btnSm}>
                          {expanded === item.id ? 'Tutup' : 'Baca'}
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deleting === item.id}
                          style={{ ...btnSm, color: '#dc2626', borderColor: '#fecaca' }}
                        >
                          {deleting === item.id ? '…' : 'Padam'}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* ── EXPANDED DETAIL ── */}
                  {expanded === item.id && (
                    <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td colSpan={6} style={{ padding: '20px 28px', background: '#f9fafb' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 8 }}>MESEJ PENUH</div>
                            <p style={{ fontSize: 14, color: '#111827', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
                              {item.mesej}
                            </p>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 8 }}>CATATAN ADMIN</div>
                            <textarea
                              value={catatan}
                              onChange={e => setCatatan(e.target.value)}
                              rows={4}
                              style={{
                                width: '100%', padding: '8px 10px', fontSize: 13,
                                border: '1px solid #d1d5db', borderRadius: 6,
                                background: '#fff', resize: 'vertical', boxSizing: 'border-box',
                              }}
                              placeholder="Nota tindakan untuk rekod dalaman…"
                            />
                            <button
                              onClick={() => saveCatatan(item)}
                              disabled={saving}
                              style={{ marginTop: 8, padding: '6px 16px', fontSize: 12, background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}
                            >
                              {saving ? 'Menyimpan…' : 'Simpan Catatan'}
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

const btnSm: React.CSSProperties = {
  padding: '5px 10px', fontSize: 12, fontWeight: 500,
  border: '1px solid #d1d5db', background: '#f9fafb',
  color: '#374151', borderRadius: 4, cursor: 'pointer',
}
