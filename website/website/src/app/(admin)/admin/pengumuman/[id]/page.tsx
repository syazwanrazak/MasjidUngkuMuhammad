'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Timestamp } from 'firebase/firestore'
import { getAllAnnouncements, addAnnouncement, updateAnnouncement } from '@/lib/firebase/firestore'
import { uploadFile, deleteFile } from '@/lib/firebase/storage'
import { useAuth } from '@/hooks/useAuth'
import type { Announcement, AnnouncementType } from '@/types'

const TYPES: AnnouncementType[] = ['Penting', 'Notis', 'Kemas Kini']

function announcementImagePath(filename: string) {
  return `announcements/${Date.now()}-${filename}`
}

export default function AdminPengumumanEditPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const isNew = params.id === 'baru'
  const fileRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [type, setType] = useState<AnnouncementType>('Notis')
  const [pinned, setPinned] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [scheduledAt, setScheduledAt] = useState(() => {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  })
  const [postFacebook, setPostFacebook] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState('')

  const MAKE_WEBHOOK = 'https://hook.eu1.make.com/s5v45neetf34niq7x7vcpuhywk4qr5u3'

  useEffect(() => {
    if (isNew || typeof params.id !== 'string') return
    getAllAnnouncements()
      .then(all => {
        const found = all.find(a => a.id === params.id)
        if (!found) { router.push('/admin/pengumuman'); return }
        setTitle(found.title)
        setBody(found.body)
        setType(found.type)
        setPinned(found.pinned)
        setImageUrl(found.imageUrl ?? '')
        setScheduledAt(found.scheduledAt.toDate().toISOString().slice(0, 16))
      })
      .catch(() => router.push('/admin/pengumuman'))
      .finally(() => setLoading(false))
  }, [params.id, isNew, router])

  async function handleImageUpload(file: File) {
    setUploading(true)
    try {
      const url = await uploadFile(announcementImagePath(file.name), file)
      setImageUrl(url)
    } catch {
      setError('Gagal muat naik gambar.')
    } finally {
      setUploading(false)
    }
  }

  async function handleRemoveImage() {
    if (imageUrl) {
      try { await deleteFile(imageUrl) } catch { /* ignore */ }
      setImageUrl('')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const data = {
        title, body, type, pinned,
        imageUrl: imageUrl || '',
        scheduledAt: Timestamp.fromDate(new Date(scheduledAt)),
        createdAt: Timestamp.now(),
        createdBy: user?.uid ?? '',
      }
      if (isNew) {
        await addAnnouncement(data)
      } else if (typeof params.id === 'string') {
        await updateAnnouncement(params.id, data)
      }
      if (postFacebook) {
        const dateStr = new Date(scheduledAt).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
        const typeLabel = type === 'Penting' ? '[PENTING] ' : type === 'Kemas Kini' ? '[KEMAS KINI] ' : ''
        const lines = [`${typeLabel}${title}`, '']
        if (body.trim()) lines.push(body.trim(), '')
        lines.push(`Tarikh: ${dateStr}`, '', 'Maklumat lanjut: https://masjidalitisam.vercel.app/pengumuman')
        const message = lines.join('\n')
        try {
          await fetch(MAKE_WEBHOOK, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, imageUrl: imageUrl || undefined }),
          })
        } catch { /* non-blocking */ }
      }
      router.push('/admin/pengumuman')
    } catch {
      setError('Berlaku ralat. Sila cuba lagi.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href="/admin/pengumuman" style={{ fontSize: 13, color: '#6b7280', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 8H3M7 4l-4 4 4 4" /></svg>
          Kembali
        </Link>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          {isNew ? 'Tulis Pengumuman Baru' : 'Edit Pengumuman'}
        </h1>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '32px', maxWidth: 680 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <Label>TAJUK *</Label>
              <input required value={title} onChange={e => setTitle(e.target.value)} style={inp} placeholder="Tajuk pengumuman…" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <Label>JENIS</Label>
                <select value={type} onChange={e => setType(e.target.value as AnnouncementType)} style={inp}>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <Label>TARIKH & MASA</Label>
                <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} style={inp} />
              </div>
            </div>

            {/* Image upload */}
            <div>
              <Label>POSTER / GAMBAR</Label>
              {imageUrl ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={imageUrl} alt="poster" style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 6, border: '1px solid #e5e7eb', display: 'block' }} />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    style={{
                      position: 'absolute', top: 8, right: 8,
                      background: 'rgba(220,38,38,0.9)', border: 'none', color: '#fff',
                      borderRadius: 4, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
                    }}
                  >
                    Buang
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: '2px dashed #d1d5db', borderRadius: 6, padding: '32px',
                    textAlign: 'center', cursor: 'pointer', background: '#f9fafb',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-teal)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#d1d5db'}
                >
                  {uploading ? (
                    <p style={{ color: '#6b7280', fontSize: 13 }}>Memuat naik…</p>
                  ) : (
                    <>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>🖼️</div>
                      <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>Klik untuk muat naik poster</p>
                      <p style={{ color: '#9ca3af', fontSize: 11, margin: '4px 0 0' }}>JPG, PNG, WebP — maks 5MB</p>
                    </>
                  )}
                </div>
              )}
              <input
                ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
              />
            </div>

            <div>
              <Label>ISI PENGUMUMAN</Label>
              <textarea value={body} onChange={e => setBody(e.target.value)} rows={5} style={{ ...inp, resize: 'vertical' }} placeholder="Huraian tambahan (pilihan)…" />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={pinned} onChange={e => setPinned(e.target.checked)} />
              Pin pengumuman ini (tunjuk di bahagian atas)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, cursor: 'pointer', padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6 }}>
              <input type="checkbox" checked={postFacebook} onChange={e => setPostFacebook(e.target.checked)} />
              <div>
                <span style={{ fontWeight: 600, color: '#166534' }}>Pos ke Facebook</span>
                <span style={{ color: '#4b5563', marginLeft: 8 }}>— auto-hantar ke halaman Facebook masjid</span>
              </div>
            </label>

            {error && <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>{error}</div>}

            <div>
              <button type="submit" disabled={saving || uploading} style={{
                padding: '12px 28px', background: saving ? '#6b7280' : 'var(--c-teal)',
                color: 'var(--c-cream)', border: 'none', borderRadius: 4,
                fontSize: 14, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
              }}>
                {saving ? 'Menyimpan…' : isNew ? 'Terbit Pengumuman' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>
      {children}
    </label>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box',
}
