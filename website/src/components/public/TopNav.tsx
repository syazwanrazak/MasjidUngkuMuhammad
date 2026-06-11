'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/',             label: 'Utama' },
  { href: '/tentang',      label: 'Tentang Kami' },
  { href: '/waktu-solat',  label: 'Waktu Solat' },
  { href: '/program',      label: 'Program' },
  { href: '/sumbangan',    label: 'Sumbangan' },
  { href: '/pengumuman',   label: 'Pengumuman' },
  { href: '/sukarelawan',  label: 'Sukarelawan' },
  { href: '/khutbah',      label: 'Khutbah' },
  { href: '/zakat',        label: 'Zakat' },
  { href: '/hubungi',      label: 'Hubungi' },
]

function Logo() {
  return (
    <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
      <img src="/logo.png" alt="Masjid Ungku Muhammad" className="top-nav-logo" style={{ height: 130, width: 'auto' }} />
    </Link>
  )
}

export function TopNav({ light = false }: { light?: boolean }) {
  const pathname = usePathname()
  const fg = light ? 'var(--c-ink)' : 'var(--c-cream)'
  const bg = light ? 'rgba(245,239,227,0.9)' : 'transparent'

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

      {/* ── Portal Kariah ── */}
      <div className="top-nav-cta">
        <Link
          href="/kariah/login"
          style={{
            background: 'var(--c-brass)', color: 'var(--c-cream)',
            padding: '10px 20px', borderRadius: 999, fontSize: 13, fontWeight: 500,
            textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 7,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          Portal Kariah
        </Link>
      </div>
    </nav>
  )
}
