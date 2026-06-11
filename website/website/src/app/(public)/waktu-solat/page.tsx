'use client'
import { useState } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { usePrayerTimes } from '@/hooks/usePrayerTimes'
import { formatTime } from '@/lib/prayer/calculate'
import type { PrayerTime } from '@/types'

const DAYS_MS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']

export default function WaktuSolatPage() {
  const { prayers, current, next, hoursUntil, minsUntil, now, weekly, mounted } = usePrayerTimes()
  const [view, setView] = useState<'hari' | 'minggu'>('hari')
  const nextFmt = next ? formatTime(next.time) : null

  const untilMs = next && now
    ? next.time.getTime() - now.getTime()
    : 0
  const pctElapsed = current && next
    ? Math.min(100, Math.max(0, 100 - (untilMs / (next.time.getTime() - current.time.getTime())) * 100))
    : 0

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── PAGE HEADER ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -80, right: -80, opacity: 0.25 }}>
          <HeroGeo size={480} color="rgba(184,148,85,0.5)" stroke={1} />
        </div>
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>
            Waktu Solat · {now?.toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) ?? ''}
          </div>
          <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
            Lima waktu,<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>satu tujuan.</span>
          </h1>

          {/* Countdown to next prayer */}
          {next && nextFmt && (
            <div className="fade-up" style={{ marginTop: 48, animationDelay: '0.4s' }}>
              <div style={{ fontSize: 13, opacity: 0.65, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>
                Solat seterusnya
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(48px, 6vw, 80px)', lineHeight: 0.9 }}>
                  {next.malay}
                </div>
                <div style={{ height: 60, width: 1, background: 'rgba(245,239,227,0.2)' }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--f-display)', fontSize: 48, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                      {nextFmt.time}
                    </span>
                    <span style={{ fontSize: 18, opacity: 0.6 }}>{nextFmt.period}</span>
                  </div>
                  <div style={{ fontSize: 14, opacity: 0.7, marginTop: 4 }}>
                    dalam{' '}
                    <span style={{ color: 'var(--c-brass-lt)', fontWeight: 600 }}>
                      {hoursUntil > 0 ? `${hoursUntil}j ` : ''}{minsUntil} minit
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar between current and next */}
              <div style={{ marginTop: 24, maxWidth: 420 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, opacity: 0.55, marginBottom: 8 }}>
                  <span>{current?.malay ?? '—'}</span>
                  <span>{next.malay}</span>
                </div>
                <div style={{ height: 3, background: 'rgba(245,239,227,0.15)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{
                    width: `${pctElapsed}%`, height: '100%',
                    background: 'var(--c-brass-lt)',
                    transition: 'width 60s linear',
                    animation: 'shimmer 2.4s ease-in-out infinite',
                  }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── VIEW TOGGLE ── */}
      <div style={{ background: 'var(--c-cream-2)', borderBottom: '1px solid var(--c-line)', padding: '0 56px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', gap: 0 }}>
          {(['hari', 'minggu'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: '18px 28px', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em',
              textTransform: 'capitalize', border: 'none', cursor: 'pointer',
              background: 'none', color: view === v ? 'var(--c-teal)' : 'var(--c-muted)',
              borderBottom: view === v ? '2px solid var(--c-teal)' : '2px solid transparent',
              transition: 'all 0.2s',
            }}>
              {v === 'hari' ? 'Hari Ini' : 'Minggu Ini'}
            </button>
          ))}
        </div>
      </div>

      {/* ── DAILY VIEW ── */}
      {view === 'hari' && (
        <section style={{ padding: '60px 56px', maxWidth: 900, margin: '0 auto' }}>
          <GeoDivider width={80} color="var(--c-teal)" opacity={0.3} />
          <div style={{ marginTop: 40, display: 'grid', gap: 14 }}>
            {!mounted
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ height: 96, background: 'var(--c-cream-2)', borderRadius: 2, opacity: 0.6 + i * 0.05 }} />
                ))
              : prayers.map(p => {
                  const isCurrent = current?.id === p.id
                  const timeFmt = formatTime(p.time)
                  return <PrayerRow key={p.id} prayer={p} isCurrent={isCurrent} timeFmt={timeFmt} />
                })
            }
          </div>
          <div style={{ marginTop: 48, padding: '24px', background: 'var(--c-sand)', borderRadius: 2 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--c-teal)', marginBottom: 10 }}>
              Nota
            </div>
            <p style={{ fontSize: 13, color: 'var(--c-ink-2)', lineHeight: 1.65 }}>
              Waktu solat dikira menggunakan kaedah Singapura (Subuh 20°, Isyak 18°) dengan mazhab Syafi&apos;i, selaras dengan JAKIM. Waktu mungkin berbeza 1–2 minit bergantung lokasi sebenar.
            </p>
          </div>
        </section>
      )}

      {/* ── WEEKLY VIEW ── */}
      {view === 'minggu' && (
        <section style={{ padding: '60px 56px', maxWidth: 1100, margin: '0 auto', overflowX: 'auto' }}>
          {!mounted ? (
            <div style={{ display: 'grid', gap: 12 }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{ height: 56, background: 'var(--c-cream-2)', borderRadius: 2 }} />
              ))}
            </div>
          ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--c-line)' }}>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: 'var(--c-muted)', fontWeight: 600, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  Hari
                </th>
                {['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak'].map(n => (
                  <th key={n} style={{ textAlign: 'center', padding: '12px 16px', color: 'var(--c-muted)', fontWeight: 600, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weekly.map(({ date, prayers: dayPrayers }, i) => {
                const isToday = i === 0
                const dayLabel = isToday ? 'Hari Ini' : DAYS_MS[date.getDay()]
                return (
                  <tr key={i} style={{
                    borderBottom: '1px solid var(--c-line)',
                    background: isToday ? 'rgba(39,89,91,0.04)' : 'transparent',
                  }}>
                    <td style={{ padding: '18px 16px' }}>
                      <div style={{ fontWeight: isToday ? 700 : 500, color: isToday ? 'var(--c-teal)' : 'var(--c-ink)' }}>
                        {dayLabel}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--c-muted)', marginTop: 2 }}>
                        {date.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })}
                      </div>
                    </td>
                    {dayPrayers.map(p => {
                      const fmt = formatTime(p.time)
                      const highlight = isToday && current?.id === p.id
                      return (
                        <td key={p.id} style={{ textAlign: 'center', padding: '18px 16px' }}>
                          <div style={{
                            fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 500,
                            color: highlight ? 'var(--c-teal)' : 'var(--c-ink)',
                            fontVariantNumeric: 'tabular-nums',
                          }}>
                            {fmt.time}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--c-muted)' }}>{fmt.period}</div>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
          )}
        </section>
      )}
    </div>
  )
}

function PrayerRow({ prayer, isCurrent, timeFmt }: {
  prayer: PrayerTime
  isCurrent: boolean
  timeFmt: { time: string; period: string }
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '24px 28px',
      background: isCurrent ? 'var(--c-teal)' : 'var(--c-cream)',
      color: isCurrent ? 'var(--c-cream)' : 'var(--c-ink)',
      border: `1px solid ${isCurrent ? 'var(--c-teal)' : 'var(--c-line)'}`,
      borderRadius: 2,
      transition: 'all 0.3s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {isCurrent && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--c-brass-lt)' }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--c-brass-lt)', animation: 'pulse-glow 2s infinite' }} />
            Sekarang
          </div>
        )}
        <div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 30, fontWeight: 500 }}>{prayer.malay}</div>
          <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>
            {prayer.name}{prayer.isPassive ? ' · Waktu larangan solat' : ''}
          </div>
        </div>
        <div className="arabic" style={{ fontSize: 28, opacity: 0.5 }}>{prayer.arabic}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontVariantNumeric: 'tabular-nums' }}>
        <span style={{ fontFamily: 'var(--f-display)', fontSize: 44, fontWeight: 500 }}>{timeFmt.time}</span>
        <span style={{ fontSize: 16, opacity: 0.6 }}>{timeFmt.period}</span>
      </div>
    </div>
  )
}
