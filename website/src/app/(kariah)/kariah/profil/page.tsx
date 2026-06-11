'use client'
import { useState, useEffect } from 'react'
import { useKariahAuth } from '@/hooks/useKariahAuth'
import { updateKariah } from '@/lib/firebase/firestore'
import type { Jantina } from '@/types'

export default function KariahProfilPage() {
  const { kariah } = useKariahAuth()

  const [nama, setNama]       = useState('')
  const [telefon, setTelefon] = useState('')
  const [alamat, setAlamat]   = useState('')
  const [jantina, setJantina] = useState<Jantina>('lelaki')
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    if (!kariah) return
    setNama(kariah.nama)
    setTelefon(kariah.telefon)
    setAlamat(kariah.alamat)
    setJantina(kariah.jantina)
  }, [kariah])

  if (!kariah) return null

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSaved(false)
    setSaving(true)
    try {
      await updateKariah(kariah!.uid, { nama: nama.trim(), telefon: telefon.trim(), alamat: alamat.trim(), jantina })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Gagal menyimpan. Sila cuba semula.')
    } finally {
      setSaving(false)
    }
  }

  const fmtDate = (ts: import('firebase/firestore').Timestamp) =>
    ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div style={{ maxWidth: 620 }}>
      <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', marginBottom: 8 }}>
        Profil Saya
      </h1>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 32 }}>
        Kemaskini maklumat peribadi anda. IC, e-mel dan tarikh lahir tidak boleh diubah.
      </p>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 32 }}>
        {/* Read-only fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24, padding: '20px', background: '#f9fafb', borderRadius: 6 }}>
          <InfoRow label="No. Kad Pengenalan" value={kariah.noKP} />
          <InfoRow label="E-mel" value={kariah.email} />
          <InfoRow label="Tarikh Lahir" value={fmtDate(kariah.tarikhLahir)} />
          <InfoRow label="Ahli Sejak" value={fmtDate(kariah.createdAt)} />
        </div>

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>Nama Penuh</label>
            <input value={nama} onChange={e => setNama(e.target.value)} required style={inputSt} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={labelSt}>No. Telefon</label>
              <input value={telefon} onChange={e => setTelefon(e.target.value)} required style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Jantina</label>
              <select value={jantina} onChange={e => setJantina(e.target.value as Jantina)} style={{ ...inputSt, appearance: 'none' }}>
                <option value="lelaki">Lelaki</option>
                <option value="perempuan">Perempuan</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelSt}>Alamat Kediaman</label>
            <textarea value={alamat} onChange={e => setAlamat(e.target.value)} required rows={3} style={{ ...inputSt, resize: 'vertical' }} />
          </div>

          {error && <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 12 }}>{error}</p>}
          {saved && <p style={{ fontSize: 13, color: '#16a34a', marginBottom: 12 }}>✓ Profil berjaya dikemaskini.</p>}

          <button type="submit" disabled={saving} style={{
            padding: '11px 28px', background: saving ? '#9ca3af' : 'var(--c-teal)',
            color: 'var(--c-cream)', border: 'none', borderRadius: 2,
            fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
          }}>
            {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14, color: '#374151', fontWeight: 500 }}>{value}</div>
    </div>
  )
}

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
  color: '#374151', marginBottom: 6, textTransform: 'uppercase',
}
const inputSt: React.CSSProperties = {
  width: '100%', padding: '10px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'var(--f-body)',
}
