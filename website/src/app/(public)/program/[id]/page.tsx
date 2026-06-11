'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { TopNav } from '@/components/public/TopNav'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import { getEvent } from '@/lib/firebase/firestore'
import { formatMalayDate } from '@/lib/utils'
import { getVideoEmbed } from '@/components/admin/EventForm'
import type { MasjidEvent } from '@/types'

const COLOR_MAP: Record<string, string> = {
  Kuliah:          'var(--c-teal)',
  'Kelas Mengaji': 'var(--c-olive)',
  Kursus:          'var(--c-brass)',
  Ceramah:         'var(--c-teal-dk)',
  Seminar:         'var(--c-olive-lt)',
  Komuniti:        'var(--c-brass)',
}

export default function ProgramDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [event, setEvent] = useState<MasjidEvent | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof params.id !== 'string') return
    getEvent(params.id)
      .then(ev => {
        if (!ev) router.push('/program')
        else setEvent(ev)
      })
      .catch(() => router.push('/program'))
      .finally(() => setLoading(false))
  }, [params.id, router])

  if (loading || !event) {
    return (
      <div style={{ background: 'var(--c-cream)', minHeight: '100vh' }}>
        <TopNav />
        <div style={{ padding: 'clamp(120px, 20vw, 160px) clamp(20px, 5vw, 56px)', textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, margin: '0 auto', borderRadius: 24, border: '2px solid var(--c-teal)', borderTopColor: 'transparent', animation: 'slow-rotate 0.8s linear infinite' }} />
        </div>
      </div>
    )
  }

  const c = COLOR_MAP[event.category] ?? 'var(--c-teal)'
  const eventDate = event.date.toDate()

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HERO COLOR BLOCK ── */}
      <section className="prog-detail-hero" style={{ position: 'relative', background: c, padding: '80px clamp(20px, 5vw, 56px) 40px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1 }}>
          <StarKhatam size={420} color="var(--c-cream)" />
        </div>
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'inline-block', background: 'rgba(245,239,227,0.95)', color: c, padding: '5px 12px', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 14 }}>
            {event.category}
          </div>
          <h1 style={{ color: 'var(--c-cream)', fontSize: 'clamp(28px, 4vw, 52px)', lineHeight: 1.1, maxWidth: 700 }}>
            {event.titleMs}
          </h1>
        </div>
      </section>

      {/* ── CONTENT ── */}
      <section className="prog-detail-content" style={{ maxWidth: 900, margin: '0 auto', padding: 'clamp(20px, 3vw, 24px) clamp(20px, 5vw, 56px) 60px' }}>
        {/* Back link */}
        <Link href="/program" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--c-muted)', textDecoration: 'none', marginBottom: 20 }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 8H3M7 4l-4 4 4 4" /></svg>
          Kembali ke Program
        </Link>

        {/* Full image */}
        {event.imageUrl && (
          <div style={{ marginBottom: 24, borderRadius: 10, overflow: 'hidden', border: '1.5px solid var(--c-sand-dk)', boxShadow: '0 4px 20px rgba(26,31,28,0.08)' }}>
            <img src={event.imageUrl} alt={event.titleMs}
              style={{ width: '100%', display: 'block', objectFit: 'contain', background: '#f9f9f9' }} />
          </div>
        )}

        {/* Video embed */}
        {event.videoUrl && (() => {
          const embed = getVideoEmbed(event.videoUrl!)
          if (!embed) return null
          return (
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--c-muted)', marginBottom: 10 }}>
                Video Rakaman
              </div>
              <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 20px rgba(26,31,28,0.12)' }}>
                <iframe
                  src={embed.embedUrl}
                  title="Video rakaman program"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                />
              </div>
            </div>
          )
        })()}

        <div className="prog-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, alignItems: 'start' }}>
          {/* Left: description */}
          <div style={{ border: '1.5px solid var(--c-sand-dk)', borderRadius: 8, padding: 'clamp(20px, 3vw, 28px)', background: 'var(--c-cream)', boxShadow: '0 2px 12px rgba(26,31,28,0.06)' }}>
            <div style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--c-muted)', marginBottom: 6 }}>Penceramah</div>
            <div style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 500, marginBottom: 20 }}>
              {event.speaker}
            </div>
            <div style={{ height: 2, background: 'var(--c-sand-dk)', borderRadius: 2, marginBottom: 22 }} />
            <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--c-ink-2)', whiteSpace: 'pre-wrap' }}>
              {event.description}
            </p>
          </div>

          {/* Right: details card */}
          <div style={{ minWidth: 'min(260px, 100%)', border: '1.5px solid var(--c-sand-dk)', borderRadius: 8, padding: 'clamp(20px, 3vw, 28px) clamp(16px, 3vw, 24px)', background: 'var(--c-cream)', boxShadow: '0 2px 12px rgba(26,31,28,0.06)' }}>
            <Detail label="Tarikh" value={formatMalayDate(eventDate)} />
            <Detail label="Masa" value={event.time} />
            <Detail label="Kategori" value={event.subcategory ? `${event.category} · ${event.subcategory}` : event.category} />
            {event.lokasi && <Detail label="Lokasi" value={event.lokasi} />}
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1.5px solid var(--c-sand-dk)', fontSize: 13, color: 'var(--c-muted)', lineHeight: 1.6, textAlign: 'center' }}>
              Terbuka untuk semua. Jom hadir!
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--c-muted)', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--c-ink)' }}>{value}</div>
    </div>
  )
}
