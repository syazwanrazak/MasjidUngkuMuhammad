'use client'
import { useState, useRef } from 'react'
import { Timestamp } from 'firebase/firestore'
import { uploadFile, eventImagePath } from '@/lib/firebase/storage'
import type { MasjidEvent, EventCategory, KuliahSubcategory } from '@/types'

type FormData = Omit<MasjidEvent, 'id' | 'createdAt'>

const CATEGORIES: EventCategory[] = ['Kuliah', 'Kelas Mengaji', 'Kursus', 'Ceramah', 'Seminar', 'Komuniti']
const KULIAH_SUBCATEGORIES: KuliahSubcategory[] = ['Subuh', 'Dhuha', 'Maghrib']
const TIME_PRESETS = [
  'Selepas Solat Subuh',
  'Selepas Solat Dhuha',
  'Selepas Solat Zohor',
  'Selepas Solat Asar',
  'Selepas Solat Maghrib',
  'Selepas Solat Isyak',
]

interface Props {
  initial?: Partial<FormData>
  onSubmit: (data: FormData) => Promise<void>
  submitLabel?: string
  disabled?: boolean
}

export function EventForm({ initial, onSubmit, submitLabel = 'Simpan', disabled: externalDisabled = false }: Props) {
  const [form, setForm] = useState<Partial<FormData>>({
    titleMs: '',
    speaker: '',
    category: 'Kuliah',
    time: '',
    lokasi: '',
    description: '',
    imageUrl: '',
    featured: false,
    archived: false,
    ...initial,
  })
  const [dateStr, setDateStr] = useState<string>(
    initial?.date ? initial.date.toDate().toISOString().slice(0, 10) : ''
  )
  const [timeMode, setTimeMode] = useState<string>(() => {
    const t = initial?.time ?? ''
    return TIME_PRESETS.includes(t) ? t : (t ? 'lain' : '')
  })
  const [postFacebook, setPostFacebook] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const MAKE_WEBHOOK = 'https://hook.eu1.make.com/s5v45neetf34niq7x7vcpuhywk4qr5u3'

  function set<K extends keyof FormData>(key: K, val: FormData[K]) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  async function handleImageUpload(file: File) {
    setUploading(true)
    try {
      const url = await uploadFile(eventImagePath(file.name), file)
      set('imageUrl', url)
    } catch {
      setError('Gagal muat naik gambar.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!dateStr) { setError('Sila pilih tarikh.'); return }
    setSaving(true)
    setError('')
    try {
      const date = Timestamp.fromDate(new Date(dateStr))
      const payload = Object.fromEntries(
        Object.entries({ ...form, date }).filter(([, v]) => v !== undefined)
      ) as FormData
      await onSubmit(payload)
      if (postFacebook) {
        const formattedDate = new Date(dateStr).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
        const fbMessage = [
          `Program: ${form.titleMs ?? ''}`,
          '',
          form.speaker ? `Penceramah: ${form.speaker}` : null,
          `Tarikh: ${formattedDate}`,
          form.time ? `Masa: ${form.time}` : null,
          form.lokasi ? `Lokasi: ${form.lokasi}` : null,
          '',
          form.description?.trim() || null,
          '',
          'Maklumat lanjut: https://masjidalitisam.vercel.app/program',
        ].filter(v => v !== null).join('\n')
        try {
          await fetch(MAKE_WEBHOOK, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: fbMessage, imageUrl: form.imageUrl || undefined }),
          })
        } catch { /* non-blocking */ }
      }
    } catch (err) {
      console.error(err)
      setError('Berlaku ralat. Sila cuba lagi.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Field label="Tajuk" required>
        <input value={form.titleMs ?? ''} onChange={e => set('titleMs', e.target.value)} required style={inputSt} placeholder="Ceramah Perdana…" />
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <Field label="Penceramah" required>
          <input value={form.speaker ?? ''} onChange={e => set('speaker', e.target.value)} required style={inputSt} placeholder="Ustaz Ahmad…" />
        </Field>
        <Field label="Kategori">
          <select value={form.category} onChange={e => {
            set('category', e.target.value as EventCategory)
            if (e.target.value !== 'Kuliah') set('subcategory', undefined)
          }} style={inputSt}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        {form.category === 'Kuliah' ? (
          <Field label="Sesi Kuliah">
            <select value={form.subcategory ?? ''} onChange={e => set('subcategory', e.target.value as KuliahSubcategory)} style={inputSt}>
              <option value="">— Pilih sesi —</option>
              {KULIAH_SUBCATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        ) : (
          <MasaField timeMode={timeMode} time={form.time ?? ''} onModeChange={m => {
            setTimeMode(m)
            set('time', TIME_PRESETS.includes(m) ? m : '')
          }} onTimeChange={t => set('time', t)} />
        )}
      </div>

      {form.category === 'Kuliah' && (
        <MasaField timeMode={timeMode} time={form.time ?? ''} onModeChange={m => {
          setTimeMode(m)
          set('time', TIME_PRESETS.includes(m) ? m : '')
        }} onTimeChange={t => set('time', t)} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="Tarikh" required>
          <input type="date" value={dateStr} onChange={e => setDateStr(e.target.value)} required style={inputSt} />
        </Field>
        <Field label="Lokasi">
          <input value={form.lokasi ?? ''} onChange={e => set('lokasi', e.target.value)} style={inputSt} placeholder="cth: Dewan Utama, Surau, Kawasan Luar" />
        </Field>
      </div>

      <Field label="Penerangan">
        <textarea
          value={form.description ?? ''}
          onChange={e => set('description', e.target.value)}
          rows={10} style={{ ...inputSt, resize: 'vertical' }}
          placeholder="Huraian program…"
        />
      </Field>

      {/* Image upload */}
      <Field label="Gambar Acara">
        {form.imageUrl ? (
          <div>
            {/* Focal point selector */}
            <div style={{ marginBottom: 8, fontSize: 12, color: '#6b7280' }}>
              Klik pada gambar untuk tetapkan fokus (bahagian yang akan dipaparkan pada kad)
            </div>
            <div
              style={{ position: 'relative', width: '100%', maxWidth: 480, cursor: 'crosshair', borderRadius: 6, overflow: 'hidden', border: '1px solid #e5e7eb' }}
              onClick={e => {
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
                set('imagePosition', `${x}% ${y}%`)
              }}
            >
              <img
                src={form.imageUrl} alt="preview"
                style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', objectPosition: form.imagePosition ?? 'center center', display: 'block' }}
              />
              {form.imagePosition && (() => {
                const [xStr, yStr] = (form.imagePosition).split(' ')
                return (
                  <div style={{
                    position: 'absolute',
                    left: xStr, top: yStr,
                    transform: 'translate(-50%, -50%)',
                    width: 20, height: 20, borderRadius: 10,
                    border: '2px solid #fff',
                    background: 'rgba(20,184,166,0.8)',
                    boxShadow: '0 0 0 2px rgba(0,0,0,0.3)',
                    pointerEvents: 'none',
                  }} />
                )
              })()}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={btnSecondary}>
                Tukar Gambar
              </button>
              <button type="button" onClick={() => { set('imageUrl', ''); set('imagePosition', undefined) }} style={{ ...btnSecondary, color: '#dc2626', borderColor: '#fecaca' }}>
                Buang
              </button>
              {form.imagePosition && (
                <button type="button" onClick={() => set('imagePosition', 'center center')} style={btnSecondary}>
                  Set Semula Fokus
                </button>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={btnSecondary}>
              {uploading ? 'Memuat naik…' : 'Pilih Gambar'}
            </button>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
      </Field>

      {/* Video URL */}
      <Field label="Video Rakaman (YouTube / Facebook)">
        <input
          value={form.videoUrl ?? ''}
          onChange={e => set('videoUrl', e.target.value || undefined)}
          style={inputSt}
          placeholder="https://www.youtube.com/watch?v=… atau https://fb.watch/…"
        />
        {form.videoUrl && (() => {
          const embed = getVideoEmbed(form.videoUrl)
          return embed ? (
            <div style={{ marginTop: 8, fontSize: 12, color: '#059669', display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 4L6 11l-3-3" /></svg>
              {embed.type === 'youtube' ? 'YouTube' : 'Facebook'} — URL sah, video akan dipaparkan.
            </div>
          ) : (
            <div style={{ marginTop: 8, fontSize: 12, color: '#dc2626' }}>
              URL tidak dikenali. Masukkan pautan YouTube atau Facebook yang sah.
            </div>
          )
        })()}
      </Field>

      <div style={{ display: 'flex', gap: 24 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.featured ?? false} onChange={e => set('featured', e.target.checked)} />
          Utamakan (Featured)
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.archived ?? false} onChange={e => set('archived', e.target.checked)} />
          Arkib
        </label>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, cursor: 'pointer', padding: '10px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6 }}>
        <input type="checkbox" checked={postFacebook} onChange={e => setPostFacebook(e.target.checked)} />
        <div>
          <span style={{ fontWeight: 600, color: '#166534' }}>Pos ke Facebook</span>
          <span style={{ color: '#4b5563', marginLeft: 8 }}>— auto-hantar ke halaman Facebook masjid</span>
        </div>
      </label>

      {error && <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>{error}</div>}

      <div>
        <button type="submit" disabled={saving || externalDisabled} style={{
          padding: '12px 28px', background: (saving || externalDisabled) ? '#6b7280' : 'var(--c-teal)',
          color: 'var(--c-cream)', border: 'none', borderRadius: 4, fontSize: 14,
          fontWeight: 600, cursor: (saving || externalDisabled) ? 'not-allowed' : 'pointer',
        }}>
          {saving ? 'Menyimpan…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6, letterSpacing: '0.06em' }}>
        {label.toUpperCase()}{required && <span style={{ color: '#dc2626' }}> *</span>}
      </label>
      {children}
    </div>
  )
}

const inputSt: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box', outline: 'none',
}

const btnSecondary: React.CSSProperties = {
  padding: '8px 14px', fontSize: 13, border: '1px solid #d1d5db',
  background: '#f9fafb', color: '#374151', borderRadius: 4, cursor: 'pointer',
}

export function getVideoEmbed(url: string): { type: 'youtube' | 'facebook'; embedUrl: string } | null {
  // YouTube: watch?v=, youtu.be/, live/, shorts/
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  if (yt) return { type: 'youtube', embedUrl: `https://www.youtube.com/embed/${yt[1]}?rel=0` }

  // Facebook video / watch / live links
  if (/facebook\.com\/.*(\/videos\/|\/watch|fb\.watch)/i.test(url) || /fb\.watch/.test(url)) {
    return { type: 'facebook', embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&width=640&show_text=false&appId` }
  }

  return null
}

function MasaField({ timeMode, time, onModeChange, onTimeChange }: {
  timeMode: string
  time: string
  onModeChange: (mode: string) => void
  onTimeChange: (val: string) => void
}) {
  return (
    <Field label="Masa" required>
      <select value={timeMode} onChange={e => onModeChange(e.target.value)} style={inputSt}>
        <option value="">— Pilih masa —</option>
        {TIME_PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
        <option value="lain">Lain (masukkan masa)</option>
      </select>
      {timeMode === 'lain' && (
        <input
          value={time}
          onChange={e => onTimeChange(e.target.value)}
          style={{ ...inputSt, marginTop: 8 }}
          placeholder="cth: 8:30 PM / 9.00 malam"
          required
        />
      )}
    </Field>
  )
}
