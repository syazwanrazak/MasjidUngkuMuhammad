'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

const NAV = [
  { href: '/',             label: 'Utama' },
  { href: '/tentang',     label: 'Tentang Kami' },
  { href: '/waktu-solat', label: 'Waktu Solat' },
  { href: '/program',     label: 'Program' },
  { href: '/sumbangan',   label: 'Sumbangan' },
  { href: '/pengumuman',    label: 'Pengumuman' },
  { href: '/sukarelawan',  label: 'Sukarelawan' },
  { href: '/sewaan',       label: 'Sewaan' },
  { href: '/hubungi',      label: 'Hubungi' },
]

function Logo() {
  return (
    <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
      <img src="/logo.png" alt="Masjid Al-Itisam" className="top-nav-logo" style={{ height: 130, width: 'auto' }} />
    </Link>
  )
}

export function TopNav({ light = false }: { light?: boolean }) {
  const pathname  = usePathname()
  const [open, setOpen] = useState(false)
  const dropRef   = useRef<HTMLDivElement>(null)
  const fg = light ? 'var(--c-ink)' : 'var(--c-cream)'
  const bg = light ? 'rgba(245,239,227,0.9)' : 'transparent'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const PORTALS = [
    {
      href: '/kariah/login',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
      ),
      label: 'Portal Kariah',
      sub: 'Ahli & Khairat Kematian',
      accent: 'var(--c-brass)',
    },
    {
      href: '/vendor/login',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 2h18l-2 7H5L3 2z"/><path d="M5 9l1 11h12l1-11"/><path d="M10 14h4"/>
        </svg>
      ),
      label: 'Portal Vendor',
      sub: 'Vendor Katering & Perkhidmatan',
      accent: 'var(--c-teal)',
    },
  ]

  return (
    <nav className="top-nav-root" style={{
      position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '22px 56px',
      background: bg,
      backdropFilter: light ? 'blur(10px)' : 'none',
      borderBottom: light ? '1px solid var(--c-line)' : 'none',
    }}>
      <Logo />
      <div className="top-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {NAV.map(it => {
          const active = pathname === it.href
          return (
            <Link key={it.href} href={it.href} style={{
              background: active ? (light ? 'var(--c-teal)' : 'rgba(245,239,227,0.15)') : 'transparent',
              color: active && light ? 'var(--c-cream)' : fg,
              padding: '10px 18px', borderRadius: 999,
              fontSize: 14, fontWeight: 500,
              textDecoration: 'none', transition: 'all 0.2s',
            }}>
              {it.label}
            </Link>
          )
        })}
      </div>

      {/* ── Portal dropdown ── */}
      <div ref={dropRef} style={{ position: 'relative' }} className="top-nav-cta">
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: 'var(--c-brass)', color: 'var(--c-cream)',
            padding: '10px 20px', borderRadius: 999, fontSize: 13, fontWeight: 500,
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 7,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          Portal
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {/* Dropdown panel */}
        {open && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
            background: '#fff', borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
            border: '1px solid rgba(0,0,0,0.08)', overflow: 'hidden',
            minWidth: 260, zIndex: 100,
          }}>
            <div style={{ padding: '8px 12px 6px', fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em' }}>
              PILIH PORTAL
            </div>
            {PORTALS.map(p => (
              <Link
                key={p.href} href={p.href}
                onClick={() => setOpen(false)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '12px 16px', textDecoration: 'none',
                  transition: 'background 0.15s',
                  borderTop: '1px solid #f3f4f6',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f9fafb'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: p.accent === 'var(--c-brass)' ? 'rgba(184,148,85,0.12)' : 'rgba(31,58,61,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: p.accent,
                }}>
                  {p.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{p.label}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{p.sub}</div>
                </div>
              </Link>
            ))}
            <div style={{ borderTop: '1px solid #f3f4f6', padding: '10px 16px' }}>
              <Link
                href="/vendor/daftar"
                onClick={() => setOpen(false)}
                style={{
                  display: 'block', textAlign: 'center', padding: '8px',
                  background: 'rgba(31,58,61,0.06)', borderRadius: 6,
                  fontSize: 12, fontWeight: 600, color: 'var(--c-teal)',
                  textDecoration: 'none',
                }}
              >
                🍽️ Daftar sebagai Vendor Baru
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
