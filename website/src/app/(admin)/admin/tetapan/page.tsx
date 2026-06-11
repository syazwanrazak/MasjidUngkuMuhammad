'use client'
import { useState, useEffect, useRef } from 'react'
import { getSettings, updateSettings } from '@/lib/firebase/firestore'
import { uploadFile } from '@/lib/firebase/storage'
import type { SiteSettings } from '@/types'

export default function AdminTetapanPage() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [uploadingQr, setUploadingQr] = useState(false)
  const [uploadingHeader, setUploadingHeader] = useState(false)
  const [uploadingMemberIdx, setUploadingMemberIdx] = useState<number | null>(null)
  const qrRef = useRef<HTMLInputElement>(null)
  const headerImgRef = useRef<HTMLInputElement>(null)
  const memberPhotoRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    getSettings()
      .then(s => { if (s) setSettings(s) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function set<K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) {
    setSettings(prev => ({ ...prev, [key]: val }))
  }

  async function handleQrUpload(file: File) {
    setUploadingQr(true)
    try {
      const url = await uploadFile(`settings/qr-sumbangan-${Date.now()}-${file.name}`, file)
      setSettings(prev => ({ ...prev, donationQrUrl: url }))
    } catch {
      setError('Gagal muat naik QR kod.')
    } finally {
      setUploadingQr(false)
    }
  }

  async function handleHeaderImgUpload(file: File) {
    setUploadingHeader(true)
    try {
      const url = await uploadFile(`settings/tentang-header-${Date.now()}-${file.name}`, file)
      setSettings(prev => ({ ...prev, aboutHeaderImageUrl: url }))
    } catch {
      setError('Gagal muat naik imej header.')
    } finally {
      setUploadingHeader(false)
    }
  }

  async function handleMemberPhotoUpload(index: number, file: File) {
    setUploadingMemberIdx(index)
    try {
      const url = await uploadFile(`settings/committee/member-${index}-${Date.now()}-${file.name}`, file)
      setSettings(prev => {
        const committee = [...(prev.committee ?? [])]
        committee[index] = { ...committee[index], imageUrl: url }
        return { ...prev, committee }
      })
    } catch {
      setError('Gagal muat naik foto ahli.')
    } finally {
      setUploadingMemberIdx(null)
    }
  }

  function updateMember(index: number, key: 'name' | 'role' | 'phone', value: string) {
    setSettings(prev => {
      const committee = [...(prev.committee ?? [])]
      committee[index] = { ...committee[index], [key]: value }
      return { ...prev, committee }
    })
  }

  function removeMember(index: number) {
    setSettings(prev => {
      const committee = [...(prev.committee ?? [])]
      committee.splice(index, 1)
      return { ...prev, committee }
    })
  }

  function addMember() {
    setSettings(prev => ({
      ...prev,
      committee: [...(prev.committee ?? []), { name: '', role: '' }],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await updateSettings(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Gagal menyimpan. Cuba lagi.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div style={{ padding: 48, color: '#6b7280' }}>Memuatkan…</div>
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Tetapan Laman</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gap: 24 }}>

          {/* Basic info */}
          <Section title="Maklumat Asas">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="NAMA MASJID">
                <input value={settings.mosqueName ?? ''} onChange={e => set('mosqueName', e.target.value)} style={inp} placeholder="Masjid Jamek Ungku Muhammad Skudai Kiri" />
              </Field>
              <Field label="TELEFON">
                <input value={settings.phone ?? ''} onChange={e => set('phone', e.target.value)} style={inp} placeholder="+603-XXXX-XXXX" />
              </Field>
            </div>
            <Field label="ALAMAT">
              <input value={settings.address ?? ''} onChange={e => set('address', e.target.value)} style={inp} placeholder="Jalan Damai 12, 50480 Kuala Lumpur" />
            </Field>
            <Field label="E-MEL">
              <input type="email" value={settings.email ?? ''} onChange={e => set('email', e.target.value)} style={inp} placeholder="(tiada emel)" />
            </Field>
          </Section>

          {/* Coordinates */}
          <Section title="Lokasi GPS">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="LATITUD">
                <input
                  type="number" step="any"
                  value={settings.coordinates?.lat ?? ''}
                  onChange={e => set('coordinates', { lat: parseFloat(e.target.value), lng: settings.coordinates?.lng ?? 101.6869 })}
                  style={inp} placeholder="3.1390"
                />
              </Field>
              <Field label="LONGITUD">
                <input
                  type="number" step="any"
                  value={settings.coordinates?.lng ?? ''}
                  onChange={e => set('coordinates', { lat: settings.coordinates?.lat ?? 3.1390, lng: parseFloat(e.target.value) })}
                  style={inp} placeholder="101.6869"
                />
              </Field>
            </div>
          </Section>

          {/* About */}
          <Section title="Perihal Masjid">
            <Field label="PENERANGAN">
              <textarea value={settings.about ?? ''} onChange={e => set('about', e.target.value)} rows={5} style={{ ...inp, resize: 'vertical' }} placeholder="Tulis sejarah dan misi masjid…" />
            </Field>
          </Section>

          {/* About header image */}
          <Section title="Imej Header Tentang">
            <Field label="IMEJ LATAR HEADER (CADANGAN: 1920×600)">
              {settings.aboutHeaderImageUrl ? (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <img src={settings.aboutHeaderImageUrl} alt="Header Tentang" style={{ width: 240, height: 100, objectFit: 'cover', borderRadius: 6, border: '1px solid #e5e7eb' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button type="button" onClick={() => headerImgRef.current?.click()} disabled={uploadingHeader} style={btnSec}>
                      {uploadingHeader ? 'Memuat naik…' : 'Tukar Imej'}
                    </button>
                    <button type="button" onClick={() => setSettings(p => ({ ...p, aboutHeaderImageUrl: '' }))} style={{ ...btnSec, color: '#dc2626', borderColor: '#fecaca' }}>
                      Buang
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => headerImgRef.current?.click()}
                  style={{ border: '2px dashed #d1d5db', borderRadius: 8, padding: '28px', textAlign: 'center', cursor: 'pointer', background: '#f9fafb' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-teal)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#d1d5db'}
                >
                  {uploadingHeader ? (
                    <p style={{ color: '#6b7280', fontSize: 13 }}>Memuat naik…</p>
                  ) : (
                    <>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>🖼️</div>
                      <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>Klik untuk muat naik imej header halaman Tentang</p>
                      <p style={{ color: '#9ca3af', fontSize: 11, margin: '4px 0 0' }}>PNG, JPG — Saiz cadangan 1920×600</p>
                    </>
                  )}
                </div>
              )}
              <input ref={headerImgRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => e.target.files?.[0] && handleHeaderImgUpload(e.target.files[0])} />
            </Field>
          </Section>

          {/* Committee */}
          <Section title="Jawatankuasa — Imam & AJK">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(settings.committee ?? []).map((member, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr auto', gap: 12, alignItems: 'center', padding: 12, background: '#f9fafb', borderRadius: 6, border: '1px solid #e5e7eb' }}>
                  {/* Photo avatar */}
                  <div style={{ position: 'relative' }}>
                    <div
                      title="Klik untuk tukar foto"
                      onClick={() => memberPhotoRefs.current[i]?.click()}
                      style={{ width: 48, height: 48, borderRadius: 24, background: 'var(--c-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer', border: '2px solid transparent', outline: '2px dashed #d1d5db' }}
                    >
                      {uploadingMemberIdx === i ? (
                        <span style={{ color: 'var(--c-cream)', fontSize: 10 }}>…</span>
                      ) : member.imageUrl ? (
                        <img src={member.imageUrl} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ color: 'var(--c-cream)', fontSize: 18, fontFamily: 'var(--f-display)', fontWeight: 500 }}>
                          {member.name.charAt(0) || '?'}
                        </span>
                      )}
                    </div>
                    <input type="file" accept="image/*" style={{ display: 'none' }}
                      ref={el => { memberPhotoRefs.current[i] = el }}
                      onChange={e => e.target.files?.[0] && handleMemberPhotoUpload(i, e.target.files[0])} />
                  </div>
                  <input value={member.name} onChange={e => updateMember(i, 'name', e.target.value)} style={inp} placeholder="Nama" />
                  <input value={member.role} onChange={e => updateMember(i, 'role', e.target.value)} style={inp} placeholder="Jawatan (cth: Imam Masjid)" />
                  <input value={member.phone ?? ''} onChange={e => updateMember(i, 'phone', e.target.value)} style={inp} placeholder="No. Telefon (cth: 0123456789)" />
                  <button type="button" onClick={() => removeMember(i)} style={{ ...btnSec, color: '#dc2626', borderColor: '#fecaca', padding: '8px 12px', fontWeight: 600 }}>✕</button>
                </div>
              ))}
              <button type="button" onClick={addMember} style={{ ...btnSec, alignSelf: 'flex-start', marginTop: 4 }}>
                + Tambah Ahli
              </button>
            </div>
            <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 8 }}>Klik bulatan gambar untuk muat naik foto ahli.</p>
          </Section>

          {/* Hadith */}
          <Section title="Hadith Hari Ini">
            <div style={{ display: 'grid', gap: 16 }}>
              <Field label="TEKS ARAB">
                <input
                  value={settings.hadith?.arabic ?? ''}
                  onChange={e => set('hadith', { ...settings.hadith, arabic: e.target.value, malay: settings.hadith?.malay ?? '', source: settings.hadith?.source ?? '' })}
                  style={{ ...inp, direction: 'rtl', fontFamily: 'var(--f-arabic)' }}
                />
              </Field>
              <Field label="TERJEMAHAN BM">
                <input
                  value={settings.hadith?.malay ?? ''}
                  onChange={e => set('hadith', { ...settings.hadith, arabic: settings.hadith?.arabic ?? '', malay: e.target.value, source: settings.hadith?.source ?? '' })}
                  style={inp}
                />
              </Field>
              <Field label="SUMBER">
                <input
                  value={settings.hadith?.source ?? ''}
                  onChange={e => set('hadith', { ...settings.hadith, arabic: settings.hadith?.arabic ?? '', malay: settings.hadith?.malay ?? '', source: e.target.value })}
                  style={inp} placeholder="Sahih al-Bukhari · Hadith 1"
                />
              </Field>
            </div>
          </Section>

          {/* Donation info */}
          <Section title="Maklumat Sumbangan">
            <Field label="PENERANGAN">
              <textarea value={settings.donationInfo ?? ''} onChange={e => set('donationInfo', e.target.value)} rows={3} style={{ ...inp, resize: 'vertical' }} />
            </Field>
            <Field label="QR KOD SUMBANGAN">
              {settings.donationQrUrl ? (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <img src={settings.donationQrUrl} alt="QR Sumbangan" style={{ width: 160, height: 160, objectFit: 'contain', border: '1px solid #e5e7eb', borderRadius: 8, background: '#fff', padding: 8 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button type="button" onClick={() => qrRef.current?.click()} disabled={uploadingQr} style={btnSec}>
                      {uploadingQr ? 'Memuat naik…' : 'Tukar QR'}
                    </button>
                    <button type="button" onClick={() => setSettings(p => ({ ...p, donationQrUrl: '' }))} style={{ ...btnSec, color: '#dc2626', borderColor: '#fecaca' }}>
                      Buang
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => qrRef.current?.click()}
                  style={{ border: '2px dashed #d1d5db', borderRadius: 8, padding: '28px', textAlign: 'center', cursor: 'pointer', background: '#f9fafb' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-teal)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#d1d5db'}
                >
                  {uploadingQr ? (
                    <p style={{ color: '#6b7280', fontSize: 13 }}>Memuat naik…</p>
                  ) : (
                    <>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>📱</div>
                      <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>Klik untuk muat naik QR kod</p>
                      <p style={{ color: '#9ca3af', fontSize: 11, margin: '4px 0 0' }}>PNG, JPG — QR untuk DuitNow, TnG, dll.</p>
                    </>
                  )}
                </div>
              )}
              <input ref={qrRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => e.target.files?.[0] && handleQrUpload(e.target.files[0])} />
            </Field>
          </Section>

        </div>

        {error && <div style={{ marginTop: 20, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>{error}</div>}
        {saved && <div style={{ marginTop: 20, padding: '10px 14px', background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: 4, fontSize: 13, color: '#065f46' }}>✓ Tetapan disimpan!</div>}

        <div style={{ marginTop: 24 }}>
          <button type="submit" disabled={saving} style={{
            padding: '12px 32px', background: saving ? '#6b7280' : 'var(--c-teal)',
            color: 'var(--c-cream)', border: 'none', borderRadius: 4,
            fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
          }}>
            {saving ? 'Menyimpan…' : 'Simpan Semua Tetapan'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '28px' }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 20 }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box',
}

const btnSec: React.CSSProperties = {
  padding: '8px 14px', fontSize: 13, border: '1px solid #d1d5db',
  background: '#f9fafb', color: '#374151', borderRadius: 4, cursor: 'pointer',
}
