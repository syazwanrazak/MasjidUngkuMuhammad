'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { getSettings, addAduan } from '@/lib/firebase/firestore'
import type { SiteSettings, AduanJenis } from '@/types'
import { Timestamp } from 'firebase/firestore'

const DEFAULT_LAT = parseFloat(process.env.NEXT_PUBLIC_MOSQUE_LAT ?? '3.1390')
const DEFAULT_LNG = parseFloat(process.env.NEXT_PUBLIC_MOSQUE_LNG ?? '101.6869')

export default function HubungiPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  // ── Aduan form state ──
  const [jenis, setJenis] = useState<AduanJenis>('cadangan')
  const [nama, setNama] = useState('')
  const [telefon, setTelefon] = useState('')
  const [email, setEmail] = useState('')
  const [mesej, setMesej] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    getSettings().then(setSettings).catch(console.error)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!mesej.trim()) { setFormError('Sila isi mesej anda.'); return }
    setFormError('')
    setSubmitting(true)
    try {
      await addAduan({
        jenis,
        nama: nama.trim() || undefined,
        telefon: telefon.trim() || undefined,
        email: email.trim() || undefined,
        mesej: mesej.trim(),
        status: 'baru',
        createdAt: Timestamp.now(),
      })
      setSubmitted(true)
      setNama(''); setTelefon(''); setEmail(''); setMesej('')
    } catch {
      setFormError('Ralat berlaku. Sila cuba semula.')
    } finally {
      setSubmitting(false)
    }
  }

  const lat = settings?.coordinates?.lat ?? DEFAULT_LAT
  const lng = settings?.coordinates?.lng ?? DEFAULT_LNG
  const address = settings?.address ?? 'Jalan Sastera U2/1, Taman TTDI Jaya, 40150 Shah Alam, Selangor'
  const phone = settings?.phone ?? '03-7832 7876'
  const contactEmail = settings?.email ?? 'masjid@alitisam.my'

  const mapSrc = `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
        </div>
        <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Jumpa Kami</div>
        <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
          Kami sentiasa<br />
          <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>di sini untuk anda.</span>
        </h1>
      </section>

      {/* ── CONTENT ── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 56px', display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 48, alignItems: 'start' }}>
        {/* Contact info */}
        <div>
          <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 32 }}>Maklumat Hubungi</div>

          <ContactItem icon="📍" label="Alamat" value={address} />
          <ContactItem icon="📞" label="Telefon" value={phone} />
          <ContactItem icon="✉️" label="E-mel" value={contactEmail} />

          <div style={{ marginTop: 40, padding: '24px', background: 'var(--c-sand)', borderRadius: 2 }}>
            <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 14 }}>Waktu Operasi</div>
            {[
              { day: 'Isnin – Jumaat', time: 'Subuh – Isyak' },
              { day: 'Sabtu & Ahad', time: 'Subuh – Isyak' },
              { day: 'Jumaat (Khutbah)', time: '12:00 TG – 2:00 PTG' },
            ].map(h => (
              <div key={h.day} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--c-line)', fontSize: 13 }}>
                <span style={{ color: 'var(--c-ink-2)' }}>{h.day}</span>
                <span style={{ fontWeight: 600, color: 'var(--c-teal)' }}>{h.time}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 32 }}>
            <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 16 }}>Media Sosial</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Facebook', handle: 'alitisam', href: 'https://www.facebook.com/alitisam/', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg> },
                { label: 'YouTube', handle: '@masjidal-itisam', href: 'https://www.youtube.com/@masjidal-itisam', icon: <svg width="18" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg> },
                { label: 'Instagram', handle: 'masjid_alitisam', href: 'https://www.instagram.com/masjid_alitisam/', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg> },
              ].map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                  background: 'var(--c-sand)', borderRadius: 2, textDecoration: 'none',
                  color: 'var(--c-ink)', fontSize: 13, fontWeight: 500, transition: 'background 0.2s',
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--c-line)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--c-sand)'}
                >
                  <span style={{ color: 'var(--c-teal)', display: 'flex', alignItems: 'center' }}>{s.icon}</span>
                  <span>{s.label}</span>
                  <span style={{ color: 'var(--c-muted)', fontWeight: 400 }}>{s.handle}</span>
                </a>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 32 }}>
            <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 16 }}>Hubungi untuk</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Tempahan Dewan', 'Kaunseling', 'Zakat & Derma', 'Program Mualaf', 'Pengurusan Jenazah'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--c-ink-2)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--c-teal)', flexShrink: 0 }} />
                  {t}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map + Nav buttons + Aduan form */}
        <div>
          {/* Embedded map */}
          <div style={{ borderRadius: 2, overflow: 'hidden', border: '1px solid var(--c-line)', height: 480 }}>
            <iframe
              src={mapSrc}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi Masjid Al-Itisam"
            />
          </div>

          {/* Navigation buttons */}
          <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
            <a
              href={`https://waze.com/ul?ll=${lat},${lng}&navigate=yes`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '11px 16px', borderRadius: 2, textDecoration: 'none', fontWeight: 600,
                fontSize: 13, border: '1.5px solid #33ccff', background: '#05c8f5',
                color: '#fff', transition: 'opacity 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.85'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
            >
              {/* Waze icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.54 7.13C19.29 3.47 15.82 1 12 1 7.03 1 3 5.03 3 10c0 2.43.95 4.63 2.5 6.26V19a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-.28A9 9 0 0 0 12 19a9 9 0 0 0 4.5-1.28V19a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-2.74C21.48 14.54 22.27 11.97 20.54 7.13zM9.5 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm-2.5 3c-1.66 0-3-.9-3-2h6c0 1.1-1.34 2-3 2z"/>
              </svg>
              Waze
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '11px 16px', borderRadius: 2, textDecoration: 'none', fontWeight: 600,
                fontSize: 13, border: '1.5px solid #d1d5db', background: '#fff',
                color: '#374151', transition: 'background 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f3f4f6'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#fff'}
            >
              {/* Google Maps pin icon */}
              <svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              Google Maps
            </a>
          </div>

          {/* ── ADUAN & CADANGAN FORM ── */}
          <div style={{ marginTop: 40, paddingTop: 36, borderTop: '1px solid var(--c-line)' }}>
            <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 10 }}>Maklum Balas</div>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 32px)', fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', lineHeight: 1.2, marginBottom: 8 }}>
              Aduan &amp; Cadangan
            </h2>
            <p style={{ fontSize: 13, color: 'var(--c-ink-2)', marginBottom: 28, lineHeight: 1.7 }}>
              Pandangan anda amat berharga. Kongsi sebarang aduan atau cadangan — kami akan memberi perhatian sepenuhnya.
            </p>

            {submitted ? (
              <div style={{
                background: 'var(--c-sand)', borderRadius: 4, padding: '32px 28px', textAlign: 'center',
                border: '1px solid var(--c-line)',
              }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
                <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 22, color: 'var(--c-teal-dk)', marginBottom: 8 }}>
                  Terima kasih!
                </h3>
                <p style={{ fontSize: 13, color: 'var(--c-ink-2)', lineHeight: 1.7, marginBottom: 20 }}>
                  Maklum balas anda telah berjaya dihantar. Pihak masjid akan menyemaknya dengan sewajarnya.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  style={{
                    padding: '9px 22px', fontSize: 13, fontWeight: 600, borderRadius: 2, cursor: 'pointer',
                    background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none',
                  }}
                >
                  Hantar Maklum Balas Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ background: 'var(--c-sand)', borderRadius: 4, padding: '28px', border: '1px solid var(--c-line)' }}>
                {/* Jenis toggle */}
                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Jenis Maklum Balas</label>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    {(['cadangan', 'aduan'] as AduanJenis[]).map(j => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setJenis(j)}
                        style={{
                          padding: '8px 20px', fontSize: 13, fontWeight: 600, borderRadius: 2, cursor: 'pointer',
                          border: `1.5px solid ${jenis === j ? 'var(--c-teal)' : 'var(--c-line)'}`,
                          background: jenis === j ? 'var(--c-teal)' : '#fff',
                          color: jenis === j ? 'var(--c-cream)' : 'var(--c-ink-2)',
                          transition: 'all 0.15s',
                        }}
                      >
                        {j === 'cadangan' ? '💡 Cadangan' : '📣 Aduan'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name + phone row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={labelStyle}>Nama <span style={{ fontWeight: 400, color: 'var(--c-muted)', textTransform: 'none' }}>(pilihan)</span></label>
                    <input
                      type="text"
                      value={nama}
                      onChange={e => setNama(e.target.value)}
                      placeholder="Boleh tanpa nama"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Telefon <span style={{ fontWeight: 400, color: 'var(--c-muted)', textTransform: 'none' }}>(pilihan)</span></label>
                    <input
                      type="tel"
                      value={telefon}
                      onChange={e => setTelefon(e.target.value)}
                      placeholder="0123456789"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Email */}
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>E-mel <span style={{ fontWeight: 400, color: 'var(--c-muted)', textTransform: 'none' }}>(pilihan)</span></label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="anda@emel.com"
                    style={inputStyle}
                  />
                </div>

                {/* Mesej */}
                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Mesej <span style={{ color: '#dc2626' }}>*</span></label>
                  <textarea
                    value={mesej}
                    onChange={e => { setMesej(e.target.value); setFormError('') }}
                    rows={4}
                    placeholder={jenis === 'cadangan' ? 'Kongsikan cadangan anda untuk penambahbaikan masjid…' : 'Huraikan aduan anda dengan jelas…'}
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 100 }}
                  />
                </div>

                {formError && (
                  <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 12, marginTop: -14 }}>{formError}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%', padding: '12px', fontSize: 14, fontWeight: 700,
                    background: submitting ? 'var(--c-line)' : 'var(--c-teal)',
                    color: 'var(--c-cream)', border: 'none', borderRadius: 2,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    letterSpacing: '0.04em', transition: 'background 0.2s',
                  }}
                >
                  {submitting ? 'Menghantar…' : 'Hantar Maklum Balas'}
                </button>

                <p style={{ fontSize: 11, color: 'var(--c-muted)', marginTop: 12, textAlign: 'center' }}>
                  Maklumat peribadi anda hanya digunakan untuk tujuan susulan dalaman dan tidak dikongsi.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--c-ink)',
  letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6,
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', fontSize: 14,
  border: '1px solid var(--c-line)', borderRadius: 2,
  background: '#fafafa', color: 'var(--c-ink)',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'var(--f-body)',
}

function ContactItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
      <div style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--c-sand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--c-muted)', marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 14, color: 'var(--c-ink)', fontWeight: 500 }}>{value}</div>
      </div>
    </div>
  )
}
