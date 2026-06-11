'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { getAllKhutbah } from '@/lib/firebase/firestore'
import type { Khutbah } from '@/types'

function getVideoEmbed(url: string): string | null {
  if (!url) return null
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const drive = url.match(/drive\.google\.com\/file\/d\/([^/]+)/)
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`
  return null
}

const DAYS_MS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const MONTHS_MS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']

function formatTarikh(d: Date): string {
  return `${DAYS_MS[d.getDay()]}, ${d.getDate()} ${MONTHS_MS[d.getMonth()]} ${d.getFullYear()}`
}

function KhutbahCard({ item, onSelect }: { item: Khutbah; onSelect: () => void }) {
  const tarikh = item.tarikh.toDate()
  const hasTeks  = !!item.teks
  const hasAudio = !!item.audioUrl
  const hasVideo = !!item.videoUrl
  const hasPdf   = !!item.pdfUrl

  return (
    <button
      onClick={onSelect}
      style={{
        width: '100%', textAlign: 'left',
        padding: '20px 22px', borderRadius: 14,
        border: '1.5px solid var(--c-line)',
        background: '#fff', cursor: 'pointer',
        transition: 'all 0.18s',
        display: 'flex', alignItems: 'flex-start', gap: 18,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-brass)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(184,148,85,0.12)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-line)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
      }}
    >
      {/* Date block */}
      <div style={{
        flexShrink: 0, width: 54, height: 54, borderRadius: 10,
        background: 'var(--c-teal)', color: 'var(--c-cream)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 20, fontFamily: 'var(--f-display)', lineHeight: 1 }}>{tarikh.getDate()}</span>
        <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.7, letterSpacing: '0.08em', marginTop: 2 }}>
          {MONTHS_MS[tarikh.getMonth()].slice(0, 3).toUpperCase()}
        </span>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, color: 'var(--c-brass)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 4 }}>
          JUMAAT · {tarikh.getFullYear()}
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--c-ink)', lineHeight: 1.3, marginBottom: 6 }}>
          {item.tajuk}
        </div>
        <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>
          Oleh {item.penceramah}
        </div>

        {/* Media badges */}
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          {hasVideo && <span style={badge('var(--c-teal)')}>▶ Video</span>}
          {hasAudio && <span style={badge('#7c3aed')}>🎙 Audio</span>}
          {hasPdf   && <span style={badge('#dc2626')}>📄 PDF</span>}
          {hasTeks  && <span style={badge('var(--c-olive)')}>📝 Teks</span>}
        </div>
      </div>

      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--c-muted)" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 4 }}>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

function badge(color: string): React.CSSProperties {
  return {
    display: 'inline-block', padding: '2px 8px', borderRadius: 999,
    fontSize: 10, fontWeight: 700,
    background: `${color}18`, color, border: `1px solid ${color}30`,
  }
}

function KhutbahDetail({ item, onClose }: { item: Khutbah; onClose: () => void }) {
  const tarikh = item.tarikh.toDate()
  const embed  = item.videoUrl ? getVideoEmbed(item.videoUrl) : null

  return (
    <div>
      {/* Back button */}
      <button
        onClick={onClose}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--c-muted)', fontSize: 13, fontWeight: 600,
          padding: '0 0 24px', marginBottom: 0,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Kembali ke senarai
      </button>

      <div style={{ fontSize: 12, color: 'var(--c-brass)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 10 }}>
        KHUTBAH JUMAAT · {formatTarikh(tarikh)}
      </div>
      <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 4vw, 48px)', color: 'var(--c-ink)', lineHeight: 1.1, marginBottom: 12 }}>
        {item.tajuk}
      </h1>
      <div style={{ fontSize: 14, color: 'var(--c-muted)', marginBottom: 28 }}>
        Oleh <strong style={{ color: 'var(--c-ink)' }}>{item.penceramah}</strong>
      </div>

      {/* Video embed */}
      {embed && (
        <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: 12, overflow: 'hidden', marginBottom: 28, background: '#000' }}>
          <iframe
            src={embed}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            allowFullScreen
            allow="accelerometer; autoplay; encrypted-media; gyroscope"
          />
        </div>
      )}

      {/* Download links */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
        {item.pdfUrl && (
          <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" style={dlBtn('var(--c-teal)')}>
            📄 Muat turun PDF
          </a>
        )}
        {item.audioUrl && (
          <a href={item.audioUrl} target="_blank" rel="noopener noreferrer" style={dlBtn('#7c3aed')}>
            🎙 Dengar audio
          </a>
        )}
      </div>

      {/* Full text */}
      {item.teks && (
        <div style={{
          background: 'var(--c-sand)', borderRadius: 12, padding: '24px 28px',
          border: '1px solid var(--c-line)',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-muted)', letterSpacing: '0.1em', marginBottom: 16 }}>TEKS KHUTBAH</div>
          <div style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--c-ink)', whiteSpace: 'pre-wrap' }}>
            {item.teks}
          </div>
        </div>
      )}
    </div>
  )
}

function dlBtn(color: string): React.CSSProperties {
  return {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '10px 18px', borderRadius: 8,
    background: `${color}12`, border: `1.5px solid ${color}40`,
    color, fontSize: 13, fontWeight: 600, textDecoration: 'none',
  }
}

export default function KhutbahPage() {
  const [items, setItems]     = useState<Khutbah[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Khutbah | null>(null)
  const [search, setSearch]   = useState('')

  useEffect(() => {
    getAllKhutbah().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = items.filter(k =>
    k.tajuk.toLowerCase().includes(search.toLowerCase()) ||
    k.penceramah.toLowerCase().includes(search.toLowerCase())
  )

  // Group by year
  const byYear = filtered.reduce<Record<number, Khutbah[]>>((acc, k) => {
    const y = k.tarikh.toDate().getFullYear()
    ;(acc[y] ??= []).push(k)
    return acc
  }, {})
  const years = Object.keys(byYear).map(Number).sort((a, b) => b - a)

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section style={{
        background: 'var(--c-teal)', color: 'var(--c-cream)',
        padding: 'clamp(100px, 14vw, 160px) clamp(20px, 6vw, 80px) clamp(60px, 8vw, 100px)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -80, right: -80, opacity: 0.15 }}>
          <HeroGeo size={460} color="rgba(184,148,85,0.5)" stroke={1} />
        </div>
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>
            Arkib Khutbah
          </div>
          <h1 className="fade-up" style={{ fontSize: 'clamp(36px, 5vw, 68px)', lineHeight: 1.05, marginTop: 18, animationDelay: '0.2s' }}>
            Khutbah Jumaat,<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>untuk tatapan semua.</span>
          </h1>
          <p className="fade-up" style={{ marginTop: 20, fontSize: 16, opacity: 0.75, maxWidth: 500, lineHeight: 1.7, animationDelay: '0.35s' }}>
            Koleksi khutbah Jumaat Masjid Al-Itisam — bagi mereka yang ingin mengulang atau yang tidak sempat hadir.
          </p>
        </div>
      </section>

      <GeoDivider />

      {/* ── CONTENT ── */}
      <section style={{ padding: 'clamp(40px, 6vw, 80px) clamp(20px, 6vw, 80px)', maxWidth: 1000, margin: '0 auto' }}>
        {selected ? (
          <KhutbahDetail item={selected} onClose={() => setSelected(null)} />
        ) : (
          <>
            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 36, maxWidth: 480 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--c-muted)" strokeWidth="2" strokeLinecap="round"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Cari tajuk atau penceramah…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%', padding: '12px 16px 12px 42px',
                  borderRadius: 10, border: '1.5px solid var(--c-line)',
                  background: '#fff', fontSize: 14, color: 'var(--c-ink)',
                  outline: 'none', fontFamily: 'var(--f-body)',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} style={{ height: 96, borderRadius: 14, background: 'var(--c-sand)', animation: 'pulse 1.5s ease-in-out infinite' }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--c-muted)' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                <p style={{ fontSize: 15 }}>
                  {search ? 'Tiada khutbah sepadan dengan carian anda.' : 'Tiada khutbah dalam arkib buat masa ini.'}
                </p>
              </div>
            ) : (
              years.map(year => (
                <div key={year} style={{ marginBottom: 40 }}>
                  <div style={{
                    fontSize: 11, fontWeight: 700, color: 'var(--c-muted)',
                    letterSpacing: '0.12em', marginBottom: 14,
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}>
                    {year}
                    <div style={{ flex: 1, height: 1, background: 'var(--c-line)' }} />
                    <span style={{ color: 'var(--c-brass)', fontSize: 10 }}>{byYear[year].length} khutbah</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {byYear[year].map(k => (
                      <KhutbahCard key={k.id} item={k} onSelect={() => setSelected(k)} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </section>

      <div style={{ height: 80 }} className="mobile-nav-spacer" />
    </div>
  )
}
