'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { EventCard } from '@/components/public/EventCard'
import { CalendarView } from '@/components/public/CalendarView'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { getPrograms } from '@/lib/firebase/firestore'
import type { MasjidEvent, EventCategory } from '@/types'

const CATEGORIES: EventCategory[] = ['Kuliah', 'Kelas Mengaji', 'Kursus', 'Ceramah', 'Seminar', 'Komuniti']

export default function ProgramPage() {
  const [filter, setFilter] = useState<EventCategory | 'Semua'>('Semua')
  const [view, setView] = useState<'grid' | 'kalendar'>('grid')
  const [events, setEvents] = useState<MasjidEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPrograms().then(setEvents).catch(() => setEvents([])).finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'Semua' ? events : events.filter(e => e.category === filter)

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.5)" stroke={0.8} />
        </div>
        <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Kuliah · Kelas · Kursus</div>
        <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
          Bersama kita,<br />
          <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>lebih bermakna.</span>
        </h1>
      </section>

      {/* ── FILTER + VIEW TOGGLE BAR ── */}
      <div style={{ background: 'var(--c-cream-2)', borderBottom: '1px solid var(--c-line)', padding: '0 clamp(20px, 4vw, 56px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 0', flexWrap: 'wrap' }}>
          {/* Category filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {(['Semua', ...CATEGORIES] as const).map(cat => (
              <button key={cat} onClick={() => setFilter(cat)} style={{
                padding: '6px 14px', fontSize: 11, fontWeight: 600, borderRadius: 999,
                border: '1px solid', cursor: 'pointer', letterSpacing: '0.08em',
                background: filter === cat ? 'var(--c-teal)' : 'transparent',
                color: filter === cat ? 'var(--c-cream)' : 'var(--c-muted)',
                borderColor: filter === cat ? 'var(--c-teal)' : 'var(--c-line)',
                transition: 'all 0.2s',
              }}>
                {cat}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div style={{ display: 'flex', border: '1px solid var(--c-line)', borderRadius: 999, overflow: 'hidden', flexShrink: 0 }}>
            {([
              { key: 'grid', icon: 'M3 3h5v5H3zM9 3h5v5H9zM15 3h5v5H15zM3 9h5v5H3zM9 9h5v5H9zM15 9h5v5H15zM3 15h5v5H3zM9 15h5v5H9zM15 15h5v5H15z', label: 'Grid' },
              { key: 'kalendar', icon: 'M8 2v3M16 2v3M3 8h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', label: 'Kalendar' },
            ] as const).map(v => (
              <button key={v.key} onClick={() => setView(v.key)} style={{
                padding: '6px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em',
                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                background: view === v.key ? 'var(--c-teal)' : 'transparent',
                color: view === v.key ? 'var(--c-cream)' : 'var(--c-muted)',
                transition: 'all 0.2s',
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={v.icon}/></svg>
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <section style={{ padding: '48px clamp(20px, 4vw, 56px)', maxWidth: 1200, margin: '0 auto' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ height: 360, background: 'var(--c-cream-2)', borderRadius: 2, animation: 'shimmer 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : view === 'kalendar' ? (
          <CalendarView events={filtered} />
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="arabic" style={{ fontSize: 48, color: 'var(--c-teal)', opacity: 0.3, marginBottom: 16 }}>لا يوجد</div>
            <p style={{ color: 'var(--c-muted)', fontSize: 15 }}>Tiada program buat masa ini.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {filtered.map(ev => <EventCard key={ev.id} event={ev} />)}
          </div>
        )}
      </section>
    </div>
  )
}
