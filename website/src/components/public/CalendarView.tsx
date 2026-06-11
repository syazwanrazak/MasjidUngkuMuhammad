'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { MasjidEvent } from '@/types'

const DOT_COLOR: Record<string, string> = {
  Kuliah:          'var(--c-teal)',
  'Kelas Mengaji': 'var(--c-olive)',
  Kursus:          'var(--c-brass)',
  Ceramah:         'var(--c-teal-dk)',
  Seminar:         'var(--c-olive-lt)',
  Komuniti:        'var(--c-brass)',
}

const DAY_LABELS = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab']
const MONTH_BM = ['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember']

function buildDays(month: Date): Date[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = new Date(firstDay)
  start.setDate(start.getDate() - firstDay.getDay()) // rewind to Sunday
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    return d
  })
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate()
}

function eventsOnDay(events: MasjidEvent[], date: Date): MasjidEvent[] {
  return events.filter(e => sameDay(e.date.toDate(), date))
}

interface Props { events: MasjidEvent[] }

export function CalendarView({ events }: Props) {
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState<Date | null>(null)

  const days = buildDays(month)
  const selectedEvents = selected ? eventsOnDay(events, selected) : []

  function prev() { setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1)); setSelected(null) }
  function next() { setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1)); setSelected(null) }

  return (
    <div>
      {/* Month navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <button onClick={prev} style={navBtnStyle}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 4L6 8l4 4"/></svg>
        </button>
        <div style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 500, color: 'var(--c-teal-dk)', letterSpacing: '-0.01em' }}>
          {MONTH_BM[month.getMonth()]} {month.getFullYear()}
        </div>
        <button onClick={next} style={navBtnStyle}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 4l4 4-4 4"/></svg>
        </button>
      </div>

      {/* Day-of-week headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 2 }}>
        {DAY_LABELS.map(d => (
          <div key={d} style={{
            textAlign: 'center', fontSize: 10, fontWeight: 700,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            color: d === 'Jum' ? 'var(--c-brass)' : 'var(--c-muted)',
            padding: '6px 0',
          }}>
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {days.map((day, i) => {
          const dayEvents = eventsOnDay(events, day)
          const inMonth   = day.getMonth() === month.getMonth()
          const isToday   = sameDay(day, today)
          const isSel     = selected ? sameDay(day, selected) : false
          const isFriday  = day.getDay() === 5

          return (
            <div
              key={i}
              onClick={() => { if (dayEvents.length) setSelected(isSel ? null : day) }}
              style={{
                minHeight: 72,
                padding: '8px 6px 6px',
                background: isSel
                  ? 'var(--c-teal)'
                  : isToday
                  ? 'var(--c-sand)'
                  : 'var(--c-cream)',
                border: isSel
                  ? '1px solid var(--c-teal)'
                  : isToday
                  ? '1px solid var(--c-sand-dk)'
                  : '1px solid var(--c-line)',
                borderRadius: 2,
                cursor: dayEvents.length ? 'pointer' : 'default',
                opacity: inMonth ? 1 : 0.25,
                transition: 'background 0.15s',
              }}
            >
              {/* Date number */}
              <div style={{
                fontSize: 13, fontWeight: isToday ? 700 : 400, lineHeight: 1,
                color: isSel ? 'var(--c-cream)' : isToday ? 'var(--c-teal)' : isFriday ? 'var(--c-brass)' : 'var(--c-ink)',
              }}>
                {day.getDate()}
              </div>

              {/* Event dots */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 6 }}>
                {dayEvents.slice(0, 3).map((ev, j) => (
                  <div key={j} style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: isSel ? 'rgba(245,239,227,0.7)' : (DOT_COLOR[ev.category] ?? 'var(--c-teal)'),
                    flexShrink: 0,
                  }} />
                ))}
                {dayEvents.length > 3 && (
                  <span style={{ fontSize: 9, color: isSel ? 'rgba(245,239,227,0.7)' : 'var(--c-muted)', lineHeight: '7px' }}>
                    +{dayEvents.length - 3}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected day panel */}
      {selected && (
        <div style={{
          marginTop: 24,
          background: 'var(--c-cream-2)',
          border: '1px solid var(--c-line)',
          borderRadius: 4,
          overflow: 'hidden',
        }}>
          {/* Panel header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--c-line)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ fontFamily: 'var(--f-display)', fontSize: 20, color: 'var(--c-teal-dk)', fontWeight: 500 }}>
              {selected.toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={() => setSelected(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-muted)', padding: 4 }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3l10 10M13 3L3 13"/></svg>
            </button>
          </div>

          {/* Event list */}
          {selectedEvents.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--c-muted)', fontSize: 14 }}>
              Tiada program pada hari ini.
            </div>
          ) : (
            <div>
              {selectedEvents.map(ev => {
                const c = DOT_COLOR[ev.category] ?? 'var(--c-teal)'
                return (
                  <Link key={ev.id} href={`/program/${ev.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '14px 20px',
                      borderBottom: '1px solid var(--c-line)',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--c-sand)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      {/* Category colour bar */}
                      <div style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: c, flexShrink: 0 }} />

                      {/* Event image thumbnail */}
                      {ev.imageUrl && (
                        <img
                          src={ev.imageUrl}
                          alt=""
                          style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
                        />
                      )}

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--f-display)', fontSize: 17, fontWeight: 500, color: 'var(--c-ink)', lineHeight: 1.2 }}>
                          {ev.titleMs}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <span>{ev.time}</span>
                          {ev.speaker && <span>· {ev.speaker}</span>}
                          {ev.lokasi && <span>· {ev.lokasi}</span>}
                        </div>
                      </div>

                      {/* Category badge + arrow */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                          padding: '3px 8px', borderRadius: 999,
                          background: c, color: 'var(--c-cream)',
                          textTransform: 'uppercase',
                        }}>
                          {ev.category}
                        </span>
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="2"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 20 }}>
        {Object.entries(DOT_COLOR).map(([cat, color]) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--c-muted)' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
            {cat}
          </div>
        ))}
      </div>
    </div>
  )
}

const navBtnStyle: React.CSSProperties = {
  width: 36, height: 36, borderRadius: '50%',
  border: '1px solid var(--c-line)', background: 'var(--c-cream)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: 'var(--c-teal)', transition: 'all 0.15s',
}
