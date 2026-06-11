import Link from 'next/link'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import type { MasjidEvent } from '@/types'
import { formatShortDate } from '@/lib/utils'

const COLOR_MAP: Record<string, string> = {
  Kuliah:          'var(--c-teal)',
  'Kelas Mengaji': 'var(--c-olive)',
  Kursus:          'var(--c-brass)',
  Ceramah:         'var(--c-teal-dk)',
  Seminar:         'var(--c-olive-lt)',
  Komuniti:        'var(--c-brass)',
}

interface Props {
  event: MasjidEvent
  className?: string
}

export function EventCard({ event, className }: Props) {
  const c = COLOR_MAP[event.category] ?? 'var(--c-teal)'

  return (
    <Link href={`/program/${event.id}`} style={{ textDecoration: 'none' }}>
      <div className={className} style={{
        position: 'relative', background: 'var(--c-cream)',
        border: '1px solid var(--c-line)', borderRadius: 2,
        overflow: 'hidden', cursor: 'pointer',
        transition: 'all 0.3s var(--ease-out)',
      }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement
          el.style.transform = 'translateY(-4px)'
          el.style.boxShadow = '0 18px 40px rgba(31,58,61,0.12)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement
          el.style.transform = 'translateY(0)'
          el.style.boxShadow = 'none'
        }}
      >
        {/* Image / colour block */}
        <div style={{ position: 'relative', aspectRatio: '16/7', background: c, overflow: 'hidden' }}>
          {event.imageUrl ? (
            <img src={event.imageUrl} alt={event.titleMs}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: event.imagePosition ?? 'center center' }} />
          ) : (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.15em',
              color: 'rgba(245,239,227,0.55)',
            }}>
              [ GAMBAR ACARA ]
            </div>
          )}
          <div style={{ position: 'absolute', inset: 0, opacity: 0.18 }}>
            <div style={{ position: 'absolute', bottom: -40, right: -40 }}>
              <StarKhatam size={180} color="rgba(245,239,227,0.5)" stroke={0.8} />
            </div>
          </div>
          <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', gap: 6 }}>
            <span style={{
              background: 'rgba(245,239,227,0.95)', color: c,
              padding: '5px 10px', fontSize: 10, fontWeight: 600,
              letterSpacing: '0.12em', textTransform: 'uppercase',
            }}>
              {event.category}
            </span>
            {event.subcategory && (
              <span style={{
                background: c, color: 'rgba(245,239,227,0.95)',
                padding: '5px 10px', fontSize: 10, fontWeight: 600,
                letterSpacing: '0.12em', textTransform: 'uppercase',
              }}>
                {event.subcategory}
              </span>
            )}
          </div>
          <div style={{
            position: 'absolute', bottom: 14, left: 14,
            background: 'rgba(245,239,227,0.95)', color: 'var(--c-ink)',
            padding: '5px 10px', fontSize: 11, fontWeight: 600,
            letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            {formatShortDate(event.date)} · {event.time}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 22px 24px' }}>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, lineHeight: 1.2, fontWeight: 500, color: 'var(--c-ink)' }}>
            {event.titleMs}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-ink-2)', marginTop: 6 }}>
            {event.speaker}
          </div>
          <p style={{
            fontSize: 14, color: 'var(--c-ink-2)', marginTop: 10, lineHeight: 1.6,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {event.description}
          </p>
          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {event.lokasi && (
              <div style={{ fontSize: 11, color: 'var(--c-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                {event.lokasi}
              </div>
            )}
            <span style={{ color: c, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              Lihat
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
