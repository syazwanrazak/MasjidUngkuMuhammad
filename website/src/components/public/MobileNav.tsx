'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

// ── 4 primary tabs ──────────────────────────────────────────────
const MAIN_ITEMS = [
  {
    href: '/', label: 'Utama',
    icon: 'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2v-9z',
  },
  {
    href: '/waktu-solat', label: 'Solat',
    icon: 'M12 2v3M12 19v3M5 12H2M22 12h-3M19 5l-2 2M7 17l-2 2M19 19l-2-2M7 7L5 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  },
  {
    href: '/program', label: 'Program',
    icon: 'M7 3v3M17 3v3M4 9h16M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  },
  {
    href: '/sumbangan', label: 'Sumbang',
    icon: 'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z',
  },
]

// ── "Lagi" drawer — secondary pages ─────────────────────────────
const MORE_ITEMS = [
  {
    href: '/pengumuman', label: 'Pengumuman',
    icon: 'M15 17h5l-1.4-1.4A2 2 0 0 1 18 14V11a6 6 0 0 0-5-5.9V4a1 1 0 0 0-2 0v1.1A6 6 0 0 0 6 11v3a2 2 0 0 1-.6 1.4L4 17h5m4 0v1a3 3 0 0 1-6 0v-1m6 0H9',
  },
  {
    href: '/sukarelawan', label: 'Sukarelawan',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  {
    href: '/galeri', label: 'Galeri',
    icon: 'M4 16l4.6-4.6a2 2 0 0 1 2.8 0L16 16m-2-2 1.6-1.6a2 2 0 0 1 2.8 0L20 14M14 8h.01M4 20h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z',
  },
  {
    href: '/tentang', label: 'Tentang Kami',
    icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  },
  {
    href: '/khutbah', label: 'Arkib Khutbah',
    icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  },
  {
    href: '/zakat', label: 'Kalkulator Zakat',
    icon: 'M9 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-4M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 7h6M12 12v4M10 14h4',
  },
  {
    href: '/hubungi', label: 'Hubungi & Aduan',
    icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  },
]

// ── Portal entries ────────────────────────────────────────────────
const PORTALS = [
  {
    href: '/kariah/login',
    label: 'Portal Kariah',
    sub: 'Ahli & Khairat Kematian',
    iconPath: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    accent: 'var(--c-brass)' as const,
    accentBg: 'rgba(184,148,85,0.08)',
    border: 'rgba(184,148,85,0.2)',
    iconBg: 'rgba(184,148,85,0.15)',
  },
]

export function MobileNav() {
  const pathname    = usePathname()
  const [open, setOpen] = useState(false)
  // Highlight "Lagi" tab when a secondary page is active
  const moreActive = MORE_ITEMS.some(it => pathname.startsWith(it.href))

  function close() { setOpen(false) }

  return (
    <>
      {/* ── Fixed bottom tab bar ──────────────────────────────── */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
        background: 'rgba(245,239,227,0.94)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--c-line)',
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
        padding: '8px 6px 20px',
      }}>
        {/* Primary links */}
        {MAIN_ITEMS.map(it => {
          const active = it.href === '/'
            ? pathname === '/'
            : pathname.startsWith(it.href)
          return (
            <Link key={it.href} href={it.href} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              padding: '6px 0',
              color: active ? 'var(--c-teal)' : 'var(--c-muted)',
              textDecoration: 'none',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={it.icon} />
              </svg>
              <span style={{ fontSize: 10, fontWeight: active ? 600 : 500 }}>{it.label}</span>
            </Link>
          )
        })}

        {/* "Lagi" tab — opens the drawer */}
        <button
          onClick={() => setOpen(true)}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            padding: '6px 0', background: 'none', border: 'none', cursor: 'pointer',
            color: moreActive || open ? 'var(--c-teal)' : 'var(--c-muted)',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h.01M12 12h.01M19 12h.01" />
          </svg>
          <span style={{ fontSize: 10, fontWeight: moreActive || open ? 600 : 500 }}>Lagi</span>
        </button>
      </nav>

      {/* ── Backdrop ─────────────────────────────────────────────── */}
      <div
        onClick={close}
        style={{
          position: 'fixed', inset: 0, zIndex: 41,
          background: 'rgba(0,0,0,0.45)',
          backdropFilter: 'blur(2px)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.25s',
        }}
      />

      {/* ── Slide-up drawer ──────────────────────────────────────── */}
      <div style={{
        position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 42,
        background: '#fff',
        borderRadius: '20px 20px 0 0',
        boxShadow: '0 -4px 40px rgba(0,0,0,0.16)',
        transform: open ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 0.32s cubic-bezier(0.32, 0.72, 0, 1)',
        maxHeight: '86dvh',
        overflowY: 'auto',
        paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)',
      }}>
        {/* Sticky header */}
        <div style={{
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px 12px',
          borderBottom: '1px solid #f3f4f6',
        }}>
          {/* Drag handle pill */}
          <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', width: 40, height: 4, borderRadius: 2, background: '#e5e7eb' }} />
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--c-ink)', marginTop: 6 }}>Lagi</span>
          <button
            onClick={close}
            style={{
              marginTop: 6, width: 30, height: 30, borderRadius: '50%',
              border: 'none', cursor: 'pointer',
              background: '#f3f4f6', color: '#6b7280',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 2-column grid of secondary nav items */}
        <div style={{ padding: '12px 16px 4px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {MORE_ITEMS.map(it => {
              const active = pathname.startsWith(it.href)
              return (
                <Link
                  key={it.href} href={it.href}
                  onClick={close}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '12px 14px', textDecoration: 'none', borderRadius: 10,
                    background: active ? 'rgba(31,58,61,0.07)' : '#f9fafb',
                    border: active ? '1px solid rgba(31,58,61,0.15)' : '1px solid #f3f4f6',
                    transition: 'background 0.15s',
                  }}
                >
                  <svg
                    width="17" height="17" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="1.7"
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{ flexShrink: 0, color: active ? 'var(--c-teal)' : '#6b7280' }}
                  >
                    <path d={it.icon} />
                  </svg>
                  <span style={{
                    fontSize: 12, fontWeight: active ? 600 : 500,
                    color: active ? 'var(--c-teal)' : 'var(--c-ink)',
                    lineHeight: 1.3,
                  }}>
                    {it.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Portal section */}
        <div style={{ padding: '16px 16px 0' }}>
          <div style={{
            fontSize: 10, fontWeight: 700, color: '#9ca3af',
            letterSpacing: '0.1em', marginBottom: 10, paddingLeft: 2,
          }}>
            PORTAL
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PORTALS.map(p => (
              <Link
                key={p.href} href={p.href}
                onClick={close}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '12px 14px', textDecoration: 'none', borderRadius: 12,
                  background: p.accentBg,
                  border: `1px solid ${p.border}`,
                }}
              >
                <div style={{
                  width: 38, height: 38, borderRadius: 9, flexShrink: 0,
                  background: p.iconBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: p.accent,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={p.iconPath} />
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-ink)' }}>{p.label}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{p.sub}</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            ))}

          </div>
        </div>

        {/* Bottom breathing room */}
        <div style={{ height: 20 }} />
      </div>
    </>
  )
}
