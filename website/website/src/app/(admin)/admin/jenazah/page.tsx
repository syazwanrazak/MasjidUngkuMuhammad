'use client'
import { useState, useEffect, useRef } from 'react'
import { Timestamp } from 'firebase/firestore'
import { getAllJenazah, addJenazah, updateJenazah, deleteJenazah } from '@/lib/firebase/firestore'
import { uploadFile, jenazahImagePath } from '@/lib/firebase/storage'
import type { Jenazah } from '@/types'

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000

export default function AdminJenazahPage() {
  const [items, setItems] = useState<Jenazah[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  // null = form closed, undefined = new, Jenazah = editing
  const [editing, setEditing] = useState<Jenazah | null | undefined>(null)

  const [namaArwah, setNamaArwah] = useState('')
  const [tarikhInput, setTarikhInput] = useState('')
  const [masaInput, setMasaInput] = useState('')
  const [catatan, setCatatan] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function load() {
    setLoading(true)
    getAllJenazah().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function openNew() {
    setEditing(undefined)
    setNamaArwah('')
    setTarikhInput('')
    setMasaInput('')
    setCatatan('')
    setImageUrl('')
  }

  function openEdit(item: Jenazah) {
    setEditing(item)
    setNamaArwah(item.namaArwah)
    const d = item.tarikhSolat.toDate()
    setTarikhInput(d.toISOString().slice(0, 10))
    setMasaInput(d.toTimeString().slice(0, 5))
    setCatatan(item.catatan ?? '')
    setImageUrl(item.imageUrl ?? '')
  }

  function closeForm() {
    setEditing(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadFile(jenazahImagePath(file.name), file)
      setImageUrl(url)
    } catch {
      alert('Gagal muat naik gambar. Sila cuba lagi.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!namaArwah.trim() || !tarikhInput || !masaInput) return
    setSaving(true)
    const tarikhSolat = Timestamp.fromDate(new Date(`${tarikhInput}T${masaInput}`))

    try {
      if (editing) {
        // Edit — preserve createdAt/expiresAt
        const payload: Parameters<typeof updateJenazah>[1] = {
          namaArwah: namaArwah.trim(),
          tarikhSolat,
        }
        if (catatan.trim()) payload.catatan = catatan.trim()
        if (imageUrl) payload.imageUrl = imageUrl
        await updateJenazah(editing.id, payload)
      } else {
        // New
        const now = Timestamp.now()
        const payload: Omit<Jenazah, 'id'> = {
          namaArwah: namaArwah.trim(),
          tarikhSolat,
          createdAt: now,
          expiresAt: Timestamp.fromMillis(now.toMillis() + TWENTY_FOUR_HOURS),
        }
        if (catatan.trim()) payload.catatan = catatan.trim()
        if (imageUrl) payload.imageUrl = imageUrl
        await addJenazah(payload)
      }
    } catch {
      alert('Berlaku ralat. Sila cuba lagi.')
    }

    setSaving(false)
    closeForm()
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam notis jenazah ini?')) return
    setDeleting(id)
    await deleteJenazah(id).catch(() => {})
    setDeleting(null)
    load()
  }

  const now = Date.now()
  const formOpen = editing !== null  // undefined = new form, Jenazah = edit form

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Solat Jenazah</h1>
        {!formOpen && (
          <button onClick={openNew} className="btn-masjid btn-teal" style={{ padding: '10px 20px', fontSize: 13 }}>
            + Tambah Notis
          </button>
        )}
      </div>

      {/* Form */}
      {formOpen && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28, marginBottom: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 20 }}>
            {editing ? `Edit: ${editing.namaArwah}` : 'Notis Solat Jenazah Baru'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Nama Arwah</label>
                <input
                  value={namaArwah}
                  onChange={e => setNamaArwah(e.target.value)}
                  placeholder="Contoh: Allahyarham Haji Ahmad bin Abdullah"
                  required
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Tarikh Solat Jenazah</label>
                  <input type="date" value={tarikhInput} onChange={e => setTarikhInput(e.target.value)} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Masa</label>
                  <input type="time" value={masaInput} onChange={e => setMasaInput(e.target.value)} required style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Catatan (pilihan)</label>
                <textarea
                  value={catatan}
                  onChange={e => setCatatan(e.target.value)}
                  placeholder="Contoh: Solat jenazah selepas solat Asar"
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              {/* Image upload */}
              <div>
                <label style={labelStyle}>Gambar Arwah (pilihan)</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                {imageUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <img src={imageUrl} alt="Arwah" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4, border: '1px solid #e5e7eb' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        style={{ fontSize: 12, color: 'var(--c-teal)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, textAlign: 'left' }}
                      >
                        {uploading ? 'Memuat naik…' : 'Tukar Gambar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setImageUrl(''); if (fileRef.current) fileRef.current.value = '' }}
                        style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, textAlign: 'left' }}
                      >
                        Buang Gambar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    style={{
                      padding: '10px 16px', fontSize: 13, cursor: uploading ? 'wait' : 'pointer',
                      border: '1px dashed #d1d5db', borderRadius: 6, background: '#f9fafb',
                      color: '#6b7280', width: '100%', textAlign: 'center',
                    }}
                  >
                    {uploading ? 'Memuat naik…' : '+ Pilih Gambar'}
                  </button>
                )}
              </div>
            </div>

            {!editing && (
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 12 }}>
                Notis ini akan hilang secara automatik selepas 24 jam dari sekarang.
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button
                type="submit"
                disabled={saving || uploading}
                className="btn-masjid btn-teal"
                style={{ padding: '10px 24px', fontSize: 13 }}
              >
                {saving ? 'Menyimpan…' : editing ? 'Kemaskini Notis' : 'Simpan Notis'}
              </button>
              <button
                type="button"
                onClick={closeForm}
                style={{ padding: '10px 24px', fontSize: 13, background: 'none', border: '1px solid #d1d5db', borderRadius: 999, cursor: 'pointer', color: '#374151' }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Tiada rekod jenazah lagi.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Arwah', 'Tarikh & Masa Solat', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const active = item.expiresAt.toMillis() > now
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6', opacity: active ? 1 : 0.5 }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt="" style={{ width: 40, height: 40, borderRadius: 4, objectFit: 'cover', flexShrink: 0 }} />
                        )}
                        <div>
                          <div style={{ fontWeight: 500, color: '#111827' }}>{item.namaArwah}</div>
                          {item.catatan && <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{item.catatan}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151' }}>
                      {item.tarikhSolat.toDate().toLocaleDateString('ms-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                      <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                        {item.tarikhSolat.toDate().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {active
                        ? <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600, background: '#dcfce7', color: '#166534' }}>Aktif</span>
                        : <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600, background: '#f3f4f6', color: '#6b7280' }}>Tamat</span>
                      }
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button
                          onClick={() => openEdit(item)}
                          style={{ fontSize: 12, color: 'var(--c-teal)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                        >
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
