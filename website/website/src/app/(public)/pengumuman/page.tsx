'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { getPublishedAnnouncements } from '@/lib/firebase/firestore'
import { formatMalayDate } from '@/lib/utils'
import type { Announcement, AnnouncementType } from '@/types'

const TYPE_COLOR: Record<AnnouncementType, string> = {
  Penting:    'var(--c-brass)',
  Notis:      'var(--c-teal)',
  'Kemas Kini': 'var(--c-olive)',
}

export default function PengumumanPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPublishedAnnouncements()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const pinned = items.filter(i => i.pinned)
  const regular = items.filter(i => !i.pinned)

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
        <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Terkini dari Masjid</div>
        <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
          Pengumuman &<br />
          <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>notis penting.</span>
        </h1>
      </section>

      {/* ── CONTENT ── */}
      <section style={{ maxWidth: 800, margin: '0 auto', padding: '60px 56px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ height: 120, background: 'var(--c-cream-2)', borderRadius: 2, animation: 'shimmer 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="arabic" style={{ fontSize: 48, color: 'var(--c-teal)', opacity: 0.3, marginBottom: 16 }}>لا يوجد</div>
            <p style={{ color: 'var(--c-muted)' }}>Tiada pengumuman buat masa ini.</p>
          </div>
        ) : (
          <>
            {/* Pinned */}
            {pinned.length > 0 && (
              <div style={{ marginBottom: 48 }}>
                <div className="eyebrow" style={{ color: 'var(--c-brass)', marginBottom: 20 }}>
                  📌 Dipin
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {pinned.map(item => <AnnouncementCard key={item.id} item={item} />)}
                </div>
              </div>
            )}

            {/* Regular */}
            {regular.length > 0 && (
              <div>
                {pinned.length > 0 && (
                  <div className="eyebrow" style={{ color: 'var(--c-muted)', marginBottom: 20 }}>Semua Pengumuman</div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {regular.map(item => <AnnouncementCard key={item.id} item={item} />)}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

function AnnouncementCard({ item }: { item: Announcement }) {
  const [expanded, setExpanded] = useState(false)
  const c = TYPE_COLOR[item.type] ?? 'var(--c-teal)'
  const date = item.scheduledAt.toDate()

  return (
    <div
      onClick={() => setExpanded(prev => !prev)}
      style={{
        padding: '22px 24px', border: '1px solid var(--c-line)', borderRadius: 2,
        borderLeft: `3px solid ${c}`, cursor: 'pointer',
        background: 'var(--c-cream)', transition: 'box-shadow 0.2s',
      }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(31,58,61,0.08)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
              padding: '3px 8px', background: c, color: 'var(--c-cream)', borderRadius: 1,
            }}>
              {item.type}
            </span>
            {item.pinned && (
              <span style={{ fontSize: 11, color: 'var(--c-brass)' }}>📌</span>
            )}
            <span style={{ fontSize: 11, color: 'var(--c-muted)' }}>
              {formatMalayDate(date)} · {date.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 500, color: 'var(--c-ink)', lineHeight: 1.2 }}>
            {item.title}
          </div>
          {expanded && (
            <div style={{ marginTop: 14 }}>
              {item.imageUrl && (
                <img
                  src={item.imageUrl} alt={item.title}
                  style={{ width: '100%', borderRadius: 4, marginBottom: 14, display: 'block' }}
                />
              )}
              {item.body && (
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--c-ink-2)', whiteSpace: 'pre-wrap' }}>
                  {item.body}
                </p>
              )}
            </div>
          )}
        </div>
        <svg
          width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"
          style={{ flexShrink: 0, marginTop: 4, color: 'var(--c-muted)', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </div>
    </div>
  )
}
