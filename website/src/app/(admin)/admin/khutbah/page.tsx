'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { getAllKhutbah, addKhutbah, updateKhutbah, deleteKhutbah } from '@/lib/firebase/firestore'
import type { Khutbah } from '@/types'

const MONTHS_MS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Og', 'Sep', 'Okt', 'Nov', 'Dis']

export default function AdminKhutbahPage() {
  const [items, setItems]   = useState<Khutbah[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  // null = closed, undefined = new, Khutbah = editing
  const [editing, setEditing] = useState<Khutbah | null | undefined>(null)

  // Form state
  const [tajuk, setTajuk]             = useState('')
  const [penceramah, setPenceramah]   = useState('')
  const [tarikhInput, setTarikhInput] = useState('')
  const [teks, setTeks]               = useState('')
  const [videoUrl, setVideoUrl]       = useState('')
  const [audioUrl, setAudioUrl]       = useState('')
  const [pdfUrl, setPdfUrl]           = useState('')

  async function load() {
    setLoading(true)
    getAllKhutbah().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function openNew() {
    setEditing(undefined)
    setTajuk('')
    setPenceramah('')
    setTarikhInput('')
    setTeks('')
    setVideoUrl('')
    setAudioUrl('')
    setPdfUrl('')
  }

  function openEdit(item: Khutbah) {
    setEditing(item)
    setTajuk(item.tajuk)
    setPenceramah(item.penceramah)
    setTarikhInput(item.tarikh.toDate().toISOString().slice(0, 10))
    setTeks(item.teks ?? '')
    setVideoUrl(item.videoUrl ?? '')
    setAudioUrl(item.audioUrl ?? '')
    setPdfUrl(item.pdfUrl ?? '')
  }

  function closeForm() { setEditing(null) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tajuk.trim() || !penceramah.trim() || !tarikhInput) return
    setSaving(true)

    const tarikh = Timestamp.fromDate(new Date(tarikhInput))
    const payload: Omit<Khutbah, 'id'> = {
      tajuk: tajuk.trim(),
      penceramah: penceramah.trim(),
      tarikh,
      createdAt: editing ? editing.createdAt : Timestamp.now(),
    }
    if (teks.trim())      payload.teks      = teks.trim()
    if (videoUrl.trim())  payload.videoUrl  = videoUrl.trim()
    if (audioUrl.trim())  payload.audioUrl  = audioUrl.trim()
    if (pdfUrl.trim())    payload.pdfUrl    = pdfUrl.trim()

    try {
      if (editing) {
        await updateKhutbah(editing.id, payload)
      } else {
        await addKhutbah(payload)
      }
    } catch {
      alert('Berlaku ralat. Sila cuba lagi.')
    }

    setSaving(false)
    closeForm()
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam khutbah ini?')) return
    setDeleting(id)
    await deleteKhutbah(id).catch(() => {})
    setDeleting(null)
    load()
  }

  const formOpen = editing !== null

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Khutbah Jumaat</h1>
        {!formOpen && (
          <button onClick={openNew} className="btn-masjid btn-teal" style={{ padding: '10px 20px', fontSize: 13 }}>
            + Tambah Khutbah
          </button>
        )}
      </div>

      {/* ── FORM ── */}
      {formOpen && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28, marginBottom: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 20 }}>
            {editing ? `Edit: ${editing.tajuk}` : 'Khutbah Baru'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 16 }}>

              {/* Tarikh + Penceramah */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Tarikh Jumaat</label>
                  <input type="date" value={tarikhInput} onChange={e => setTarikhInput(e.target.value)} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Penceramah / Imam</label>
                  <input
                    value={penceramah}
                    onChange={e => setPenceramah(e.target.value)}
                    placeholder="Contoh: Ustaz Ahmad bin Ali"
                    required style={inputStyle}
                  />
                </div>
              </div>

              {/* Tajuk */}
              <div>
                <label style={labelStyle}>Tajuk Khutbah</label>
                <input
                  value={tajuk}
                  onChange={e => setTajuk(e.target.value)}
                  placeholder="Contoh: Menghargai Nikmat Kesihatan"
                  required style={inputStyle}
                />
              </div>

              {/* Media links */}
              <div>
                <label style={labelStyle}>Pautan Video (YouTube / Google Drive — pilihan)</label>
                <input
                  value={videoUrl}
                  onChange={e => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Pautan Audio (pilihan)</label>
                  <input
                    value={audioUrl}
                    onChange={e => setAudioUrl(e.target.value)}
                    placeholder="https://..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Pautan PDF (pilihan)</label>
                  <input
                    value={pdfUrl}
                    onChange={e => setPdfUrl(e.target.value)}
                    placeholder="https://..."
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Teks */}
              <div>
                <label style={labelStyle}>Teks Khutbah (pilihan)</label>
                <textarea
                  value={teks}
                  onChange={e => setTeks(e.target.value)}
                  placeholder="Masukkan teks penuh khutbah di sini…"
                  rows={8}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button type="submit" disabled={saving} className="btn-masjid btn-teal" style={{ padding: '10px 24px', fontSize: 13 }}>
                {saving ? 'Menyimpan…' : editing ? 'Kemaskini' : 'Simpan Khutbah'}
              </button>
              <button type="button" onClick={closeForm} style={{ padding: '10px 24px', fontSize: 13, background: 'none', border: '1px solid #d1d5db', borderRadius: 999, cursor: 'pointer', color: '#374151' }}>
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── LIST ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>
            Tiada rekod khutbah lagi. Klik "Tambah Khutbah" untuk mula.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tarikh', 'Tajuk', 'Penceramah', 'Media', 'Tindakan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const d = item.tarikh.toDate()
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 600, color: '#111827' }}>{d.getDate()} {MONTHS_MS[d.getMonth()]} {d.getFullYear()}</div>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Jumaat</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#111827', maxWidth: 300 }}>{item.tajuk}</div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151' }}>{item.penceramah}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {item.videoUrl && <span style={chip('#1f3a3d')}>VID</span>}
                        {item.audioUrl && <span style={chip('#7c3aed')}>AUD</span>}
                        {item.pdfUrl   && <span style={chip('#dc2626')}>PDF</span>}
                        {item.teks     && <span style={chip('#5c6b3f')}>TKS</span>}
                        {!item.videoUrl && !item.audioUrl && !item.pdfUrl && !item.teks && (
                          <span style={{ fontSize: 11, color: '#9ca3af' }}>—</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => openEdit(item)} style={{ fontSize: 12, color: 'var(--c-teal)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                          Edit
                        </button>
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

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 600, color: '#374151',
  marginBottom: 6, letterSpacing: '0.04em',
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
}

function chip(color: string): React.CSSProperties {
  return {
    display: 'inline-block', padding: '2px 6px', borderRadius: 4,
    fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
    background: `${color}18`, color, border: `1px solid ${color}30`,
  }
}
