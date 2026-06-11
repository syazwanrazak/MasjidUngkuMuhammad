'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { TopNav } from '@/components/public/TopNav'
import { EventCard } from '@/components/public/EventCard'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { MorphStar } from '@/components/patterns/MorphStar'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { usePrayerTimes } from '@/hooks/usePrayerTimes'
import { getPrograms, getSettings, getActiveJenazah } from '@/lib/firebase/firestore'
import { formatTime } from '@/lib/prayer/calculate'
import { PushNotificationBanner } from '@/components/public/PushNotificationBanner'
import type { MasjidEvent, SiteSettings, Jenazah } from '@/types'

const DEFAULT_HADITH = {
  arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
  malay: 'Sesungguhnya setiap amalan itu bergantung kepada niat.',
  source: 'Sahih al-Bukhari · Hadith 1',
}

const HERO_IMAGES = ['/mosque-1.jpg', '/mosque-2.jpg', '/mosque-3.jpg']

export default function HomePage() {
  const { prayers, current, next, hoursUntil, minsUntil, now } = usePrayerTimes()
  const [events, setEvents] = useState<MasjidEvent[]>([])
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [jenazah, setJenazah] = useState<Jenazah[]>([])
  const [evIdx, setEvIdx] = useState(0)
  const [heroIdx, setHeroIdx] = useState(0)

  useEffect(() => {
    getPrograms().then(setEvents).catch(() => {})
    getSettings().then(setSettings).catch(() => {})
    getActiveJenazah().then(setJenazah).catch(() => {})
  }, [])

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 6000)
    return () => clearInterval(t)
  }, [])

  const hadith = settings?.hadith ?? DEFAULT_HADITH
  const nextFmt = next ? formatTime(next.time) : null

  return (
    <div style={{ width: '100%' }}>
      {/* ── HERO ── */}
      <section className="hero-section" style={{
        position: 'relative', minHeight: 820,
        background: 'var(--c-teal-dk)', color: 'var(--c-cream)', overflow: 'hidden',
      }}>
        <TopNav />

        {/* Crossfading mosque photos */}
        {HERO_IMAGES.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            priority={i === 0}
            style={{
              objectFit: 'cover',
              objectPosition: 'center',
              opacity: i === heroIdx ? 1 : 0,
              transition: 'opacity 1.5s ease-in-out',
              animation: i === heroIdx ? 'ken-burns 24s ease-in-out infinite alternate' : 'none',
            }}
          />
        ))}
        {/* Dark overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(13,43,34,0.25) 0%, rgba(13,43,34,0.55) 60%, rgba(13,43,34,0.80) 100%)',
        }} />

        {/* Geo ornaments */}
        <div style={{ position: 'absolute', top: -120, right: -120, opacity: 0.5 }}>
          <HeroGeo size={620} color="rgba(184,148,85,0.35)" stroke={1} />
        </div>
        <div style={{ position: 'absolute', bottom: -180, left: -180, opacity: 0.35 }}>
          <HeroGeo size={520} color="rgba(245,239,227,0.18)" stroke={0.8} />
        </div>

        {/* Hero copy */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 clamp(20px, 6vw, 88px)', maxWidth: 1100 }}>
          <div className="eyebrow fade-up" style={{ animationDelay: '0.1s', color: 'var(--c-brass-lt)' }}>
            السلام عليكم · Selamat pulang ke rumah
          </div>
          <h1 className="fade-up" style={{ marginTop: 22, fontSize: 'clamp(38px, 7vw, 110px)', lineHeight: 0.94, letterSpacing: '-0.02em', animationDelay: '0.25s' }}>
            Temui ketenangan<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>dalam solat.</span>
          </h1>
          <p className="fade-up" style={{ marginTop: 28, fontSize: 'clamp(15px, 2.5vw, 19px)', lineHeight: 1.55, maxWidth: 480, opacity: 0.85, animationDelay: '0.45s' }}>
            Masjid komuniti Skudai Kiri untuk semua — lima waktu sehari, program ilmiah, dan komuniti yang mesra. Selamat datang.
          </p>
          <div className="fade-up" style={{ display: 'flex', gap: 14, marginTop: 40, animationDelay: '0.6s', flexWrap: 'wrap' }}>
            <Link href="/waktu-solat" className="btn-masjid btn-brass" style={{ padding: '16px 28px', fontSize: 15 }}>
              Waktu Solat Hari Ini
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </Link>
            <Link href="/program" className="btn-masjid btn-ghost" style={{ padding: '16px 28px', fontSize: 15 }}>
              Sertai Komuniti
            </Link>
          </div>
        </div>

        {/* Live indicator */}
        <div className="hero-live" style={{ position: 'absolute', top: 110, right: 88, display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.7 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: '#94c474', animation: 'pulse-glow 2.4s infinite' }} />
          Siaran langsung · {now?.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }) ?? '--:--'}
        </div>

        {/* Prayer countdown */}
        {next && nextFmt && (
          <div className="fade-up hero-countdown" style={{ position: 'absolute', bottom: 56, right: 88, animationDelay: '0.8s' }}>
            <div style={{
              background: 'rgba(245,239,227,0.06)',
              border: '1px solid rgba(245,239,227,0.18)',
              backdropFilter: 'blur(20px)',
              padding: '26px 32px', borderRadius: 4, minWidth: 320,
            }}>
              <div className="eyebrow" style={{ color: 'var(--c-brass-lt)' }}>Solat seterusnya · {next.malay}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 14 }}>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 64, lineHeight: 0.9 }}>{next.malay}</div>
                <div className="arabic" style={{ fontSize: 32, opacity: 0.6 }}>{next.arabic}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 16, fontVariantNumeric: 'tabular-nums' }}>
                <div style={{ fontSize: 42, fontFamily: 'var(--f-display)', fontWeight: 500 }}>
                  {nextFmt.time}<span style={{ fontSize: 18, opacity: 0.6, marginLeft: 6 }}>{nextFmt.period}</span>
                </div>
                <div style={{ flex: 1, height: 1, background: 'rgba(245,239,227,0.2)' }} />
                <div style={{ fontSize: 13, opacity: 0.7 }}>
                  dalam <span style={{ color: 'var(--c-brass-lt)', fontWeight: 600 }}>
                    {hoursUntil > 0 ? `${hoursUntil}j ` : ''}{minsUntil}m
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── JENAZAH NOTICE ── */}
      {jenazah.map(j => (
        <div key={j.id} className="jenazah-card" style={{
          background: 'var(--c-teal-dk)',
          borderBottom: '2px solid var(--c-brass)',
          padding: 'clamp(32px, 4vw, 52px) clamp(20px, 4vw, 56px)',
          display: 'flex', alignItems: 'stretch', gap: 0,
        }}>
          {/* Left: Arabic phrase + text */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <div className="arabic jenazah-arabic" style={{ fontSize: 36, color: 'var(--c-brass-lt)', flexShrink: 0, direction: 'rtl', lineHeight: 1, whiteSpace: 'nowrap' }}>
              إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُون
            </div>
            <div className="jenazah-sep" style={{ width: 1, alignSelf: 'stretch', background: 'rgba(245,239,227,0.15)', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div className="eyebrow" style={{ color: 'var(--c-brass-lt)' }}>Solat Jenazah</div>
              <div style={{ color: 'var(--c-cream)', fontFamily: 'var(--f-display)', fontSize: 28, marginTop: 6, fontWeight: 500, lineHeight: 1.2 }}>
                {j.namaArwah}
              </div>
              <div style={{ color: 'rgba(245,239,227,0.6)', fontSize: 14, marginTop: 8 }}>
                {j.tarikhSolat.toDate().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long' })}
                {' · '}
                {j.tarikhSolat.toDate().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                {' · Di Masjid Ungku Muhammad'}
              </div>
              {j.catatan && (
                <div style={{ color: 'rgba(245,239,227,0.45)', fontSize: 13, marginTop: 6, whiteSpace: 'pre-line' }}>{j.catatan}</div>
              )}
            </div>
          </div>

          {/* Right: photo centred in its own column */}
          {j.imageUrl && (
            <>
              <div style={{ width: 1, background: 'rgba(245,239,227,0.1)', margin: '0 clamp(20px, 3vw, 44px)', flexShrink: 0 }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 160 }}>
                <img
                  src={j.imageUrl}
                  alt={j.namaArwah}
                  style={{
                    width: 148, height: 148, borderRadius: 6,
                    objectFit: 'cover',
                    border: '2px solid rgba(184,148,85,0.4)',
                  }}
                />
              </div>
            </>
          )}
        </div>
      ))}

      {/* Push notification — moved to TopNav bell button */}

      {/* ── PRAYER STRIP ── */}
      <section style={{ background: 'var(--c-cream-2)', padding: 'clamp(40px, 6vw, 68px) clamp(20px, 4vw, 56px)', borderBottom: '1px solid var(--c-line)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="eyebrow">
              Hari ini · {now?.toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long' }) ?? ''}
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 48px)', marginTop: 12 }}>Lima waktu pembuka hari</h2>
          </div>
          <Link href="/waktu-solat" style={{ color: 'var(--c-teal)', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
            Lihat jadual mingguan
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 14 }}>
          {prayers.map(p => {
            const isCurrent = current?.id === p.id
            const timeFmt = formatTime(p.time)
            return (
              <div key={p.id} style={{
                position: 'relative', padding: '26px 22px 22px',
                background: isCurrent ? 'var(--c-teal)' : 'var(--c-cream)',
                color: isCurrent ? 'var(--c-cream)' : 'var(--c-ink)',
                border: `1px solid ${isCurrent ? 'var(--c-teal)' : 'var(--c-line)'}`,
                borderRadius: 2,
                animation: isCurrent ? 'pulse-glow 3s infinite' : 'none',
              }}>
                {isCurrent && (
                  <div style={{ position: 'absolute', top: 8, right: 10, fontSize: 9, letterSpacing: '0.15em', color: 'var(--c-brass-lt)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: 3, background: 'var(--c-brass-lt)' }} /> sekarang
                  </div>
                )}
                <div className="arabic" style={{ fontSize: 22, opacity: 0.8 }}>{p.arabic}</div>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 26, marginTop: 4, fontWeight: 500 }}>{p.malay}</div>
                <div style={{ fontSize: 11, opacity: 0.65 }}>{p.name}</div>
                <div style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 4, fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 500 }}>{timeFmt.time}</span>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>{timeFmt.period}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── QUICK ACTIONS ── */}
      <section style={{ background: 'var(--c-cream)', padding: 'clamp(48px, 7vw, 88px) clamp(20px, 4vw, 56px) clamp(32px, 5vw, 56px)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          {[
            { label: 'Kariah',   sub: 'Portal Ahli Kariah',     desc: 'Log masuk / Daftar',      color: 'var(--c-brass)',    href: '/kariah/login', image: '/sumbangan.webp' },
            { label: 'Program',  sub: 'Program & kuliah',       desc: 'Minggu ini & seterusnya', color: 'var(--c-teal)',     href: '/program',   image: '/program.webp' },
            { label: 'Kelas',    sub: 'Daftar kelas',           desc: 'Tafsir, Tahsin, Mualaf',  color: 'var(--c-olive)',    href: '/program',   image: '/kelas.webp' },
            { label: 'Sukarela', sub: 'Jadi sukarelawan',       desc: 'Luangkan masa',           color: 'var(--c-teal-lt)', href: '/hubungi',   image: '/sukarelawan.jpg' },
          ].map(a => (
            <Link key={a.label} href={a.href} style={{ textDecoration: 'none' }}>
              <div style={{
                position: 'relative', background: a.color, color: 'var(--c-cream)',
                padding: '32px 28px', borderRadius: 2, overflow: 'hidden',
                transition: 'transform 0.4s var(--ease-out)', cursor: 'pointer',
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
              >
                {/* Background photo */}
                <img src={a.image} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: 0.76 }} />
                {/* Grey gradient overlay — improves text legibility */}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.60) 100%)' }} />

                {/* Content */}
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: -62, right: -58, opacity: 0.18 }}>
                    <StarKhatam size={140} color="var(--c-cream)" />
                  </div>
                  <div className="eyebrow" style={{ color: 'rgba(245,239,227,0.7)' }}>{a.sub}</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 38, marginTop: 14, fontWeight: 500 }}>{a.label}</div>
                  <div style={{ fontSize: 13, opacity: 0.7, marginTop: 6 }}>{a.desc}</div>
                  <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <span>Buka</span>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── HADITH ── */}
      <section style={{ background: 'var(--c-sand)', padding: 'clamp(64px, 8vw, 120px) clamp(20px, 4vw, 56px)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', opacity: 0.2 }}>
          <MorphStar size={620} color="var(--c-teal)" duration={20} />
        </div>
        <div style={{ position: 'relative', maxWidth: 740, margin: '0 auto' }}>
          <div className="eyebrow" style={{ color: 'var(--c-teal)' }}>Hadith Hari Ini</div>
          <div className="arabic hadith-arabic" style={{ fontSize: 56, color: 'var(--c-teal-dk)', marginTop: 32, lineHeight: 1.4, direction: 'rtl' }}>
            {hadith.arabic}
          </div>
          <GeoDivider width={140} color="var(--c-teal)" opacity={0.5} />
          <div className="hadith-quote" style={{ fontFamily: 'var(--f-display)', fontSize: 28, fontStyle: 'italic', color: 'var(--c-teal-dk)', marginTop: 22, lineHeight: 1.35 }}>
            &ldquo;{hadith.malay}&rdquo;
          </div>
          <div style={{ fontSize: 11, color: 'var(--c-teal)', marginTop: 36, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.6 }}>
            — {hadith.source}
          </div>
        </div>
      </section>

      {/* ── EVENTS ── */}
      <section className="events-section">
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="events-header">
          <div>
            <div className="eyebrow">Akan Datang</div>
            <h2 style={{ fontSize: 'clamp(20px, 2.2vw, 34px)', marginTop: 8 }}>
              Berkumpul, belajar, <span style={{ fontStyle: 'italic', color: 'var(--c-olive)' }}>berbuka bersama.</span>
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="events-arrows">
            <button
              onClick={() => setEvIdx(i => Math.max(0, i - 1))}
              disabled={evIdx === 0}
              style={{
                width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--c-line-2)',
                background: evIdx === 0 ? 'var(--c-cream)' : 'var(--c-teal)',
                color: evIdx === 0 ? 'var(--c-muted)' : 'var(--c-cream)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: evIdx === 0 ? 'default' : 'pointer', opacity: evIdx === 0 ? 0.4 : 1,
                transition: 'all 0.2s',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M10 4L6 8l4 4"/></svg>
            </button>
            <button
              onClick={() => setEvIdx(i => Math.min(events.length - 3, i + 1))}
              disabled={evIdx >= events.length - 3}
              style={{
                width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--c-line-2)',
                background: evIdx >= events.length - 3 ? 'var(--c-cream)' : 'var(--c-teal)',
                color: evIdx >= events.length - 3 ? 'var(--c-muted)' : 'var(--c-cream)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: evIdx >= events.length - 3 ? 'default' : 'pointer', opacity: evIdx >= events.length - 3 ? 0.4 : 1,
                transition: 'all 0.2s',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M6 4l4 4-4 4"/></svg>
            </button>
            </div>{/* end events-arrows */}
            <Link href="/program" className="btn-masjid btn-teal" style={{ padding: '10px 18px', fontSize: 13 }}>Semua Program</Link>
          </div>
        </div>
        {events.length === 0 ? (
          <p style={{ color: 'var(--c-muted)', fontSize: 15, padding: '0 20px' }}>Tiada acara akan datang buat masa ini.</p>
        ) : (
          <>
            {/* Desktop: 3-column grid with prev/next buttons */}
            <div className="events-grid-desktop">
              {events.slice(evIdx, evIdx + 3).map(ev => <EventCard key={ev.id} event={ev} />)}
            </div>

            {/* Mobile: horizontal scroll-snap, all events, swipe to navigate */}
            <div className="events-scroll-mobile">
              {events.map(ev => <EventCard key={ev.id} event={ev} />)}
            </div>
          </>
        )}
        </div>
      </section>
    </div>
  )
}
