'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITEMS = [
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
  {
    href: '/tentang', label: 'Lain',
    icon: 'M5 12h.01M12 12h.01M19 12h.01',
  },
]

export function MobileNav() {
  const pathname = usePathname()
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
      background: 'rgba(245,239,227,0.92)',
      backdropFilter: 'blur(16px)',
      borderTop: '1px solid var(--c-line)',
      display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
      padding: '8px 6px 20px',
    }}>
      {ITEMS.map(it => {
        const active = pathname === it.href || (it.href !== '/' && pathname.startsWith(it.href))
        return (
          <Link key={it.href} href={it.href} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            padding: '6px 0', color: active ? 'var(--c-teal)' : 'var(--c-muted)',
            textDecoration: 'none',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d={it.icon} />
            </svg>
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 500 }}>{it.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
