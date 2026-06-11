'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { getGallery } from '@/lib/firebase/firestore'
import type { GalleryItem, MediaType } from '@/types'

export default function GaleriPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [filter, setFilter] = useState<MediaType | 'semua'>('semua')
  const [selected, setSelected] = useState<GalleryItem | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getGallery()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'semua' ? items : items.filter(i => i.type === filter)

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section className="pg-hero">
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
        </div>
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Kenangan Bersama</div>
          <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
            Galeri<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>komuniti kami.</span>
          </h1>
        </div>
      </section>

      {/* ── FILTER ── */}
      <div className="pg-tabs" style={{ background: 'var(--c-cream-2)' }}>
        <div style={{ display: 'flex', gap: 0 }}>
          {([['semua', 'Semua'], ['image', 'Gambar'], ['video', 'Video']] as const).map(([v, label]) => (
            <button key={v} onClick={() => setFilter(v)} style={{
              padding: '18px 24px', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
              background: 'none', color: filter === v ? 'var(--c-teal)' : 'var(--c-muted)',
              borderBottom: filter === v ? '2px solid var(--c-teal)' : '2px solid transparent',
              transition: 'all 0.2s',
            }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── GRID ── */}
      <section className="pg-body" style={{ maxWidth: 1200, margin: '0 auto' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ aspectRatio: '4/3', background: 'var(--c-cream-2)', borderRadius: 2, animation: 'shimmer 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: 'var(--c-muted)' }}>Tiada item dalam galeri buat masa ini.</p>
          </div>
        ) : (
          <div style={{ columns: '3 220px', gap: 14 }}>
            {filtered.map(item => (
              <GalleryTile key={item.id} item={item} onClick={() => setSelected(item)} />
            ))}
          </div>
        )}
      </section>

      {/* ── LIGHTBOX ── */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(18,36,38,0.92)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(16px, 4vw, 32px)',
          }}
        >
          <div onClick={e => e.stopPropagation()} style={{ maxWidth: 900, width: '100%', position: 'relative' }}>
            <button
              onClick={() => setSelected(null)}
              style={{
                position: 'absolute', top: 8, right: 8, zIndex: 1,
                width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(18,36,38,0.7)', border: '1px solid rgba(245,239,227,0.2)',
                borderRadius: '50%', color: 'var(--c-cream)', cursor: 'pointer', fontSize: 18,
              }}
              aria-label="Tutup"
            >
              ✕
            </button>
            {selected.type === 'video' ? (
              <video
                src={selected.url}
                controls
                autoPlay
                style={{ width: '100%', borderRadius: 2, maxHeight: '80vh', objectFit: 'contain' }}
              />
            ) : (
              <img
                src={selected.url}
                alt={selected.caption}
                style={{ width: '100%', borderRadius: 2, maxHeight: '80vh', objectFit: 'contain' }}
              />
            )}
            {selected.caption && (
              <div style={{ marginTop: 16, fontSize: 14, color: 'rgba(245,239,227,0.7)', textAlign: 'center' }}>
                {selected.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function GalleryTile({ item, onClick }: { item: GalleryItem; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{ marginBottom: 14, cursor: 'pointer', borderRadius: 2, overflow: 'hidden', position: 'relative', breakInside: 'avoid' }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.opacity = '0.85'
        el.style.transform = 'scale(0.99)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.opacity = '1'
        el.style.transform = 'scale(1)'
      }}
      role="button"
      tabIndex={0}
      aria-label={item.caption || 'Buka gambar'}
    >
      {item.type === 'video' ? (
        <div style={{ position: 'relative', background: 'var(--c-teal-dk)', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <video src={item.url} style={{ width: '100%', display: 'block' }} muted />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: 'rgba(245,239,227,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--c-teal)" stroke="none"><path d="M8 5v14l11-7z" /></svg>
            </div>
          </div>
        </div>
      ) : (
        <img src={item.url} alt={item.caption} style={{ width: '100%', display: 'block', transition: 'transform 0.3s' }} loading="lazy" />
      )}
    </div>
  )
}
