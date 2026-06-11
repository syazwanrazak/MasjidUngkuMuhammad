'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useKariahAuth } from '@/hooks/useKariahAuth'

const NAV = [
  { label: 'Dashboard',         href: '/kariah/dashboard' },
  { label: 'Khairat Kematian',  href: '/kariah/khairat' },
  { label: 'Profil Saya',       href: '/kariah/profil' },
]

export function KariahNav() {
  const pathname = usePathname()
  const router   = useRouter()
  const { kariah, logout } = useKariahAuth()

  async function handleLogout() {
    await logout()
    router.push('/kariah/login')
  }

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'var(--c-teal-dk)', color: 'var(--c-cream)',
      borderBottom: '1px solid rgba(245,239,227,0.1)',
    }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto', padding: '0 24px',
        display: 'flex', alignItems: 'center', gap: 0, height: 60,
      }}>
        {/* Logo */}
        <Link href="/kariah/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginRight: 36 }}>
          <img src="/logo.png" alt="Al-Itisam" style={{ height: 36, width: 'auto' }} />
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 16, color: 'var(--c-cream)', fontWeight: 500 }}>
            Portal Kariah
          </span>
        </Link>

        {/* Nav links */}
        <nav style={{ display: 'flex', gap: 4, flex: 1 }}>
          {NAV.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href} style={{
                padding: '6px 14px', borderRadius: 2, fontSize: 13, fontWeight: 500,
                textDecoration: 'none', transition: 'all 0.15s',
                background: active ? 'rgba(245,239,227,0.12)' : 'transparent',
                color: active ? 'var(--c-cream)' : 'rgba(245,239,227,0.6)',
              }}>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {kariah && (
            <span style={{ fontSize: 13, color: 'rgba(245,239,227,0.7)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {kariah.nama.split(' ')[0]}
            </span>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: '6px 14px', fontSize: 12, fontWeight: 600, borderRadius: 2, cursor: 'pointer',
              border: '1px solid rgba(245,239,227,0.25)', background: 'transparent',
              color: 'rgba(245,239,227,0.65)', letterSpacing: '0.06em',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(245,239,227,0.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--c-cream)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'rgba(245,239,227,0.65)' }}
          >
            Log Keluar
          </button>
        </div>
      </div>
    </header>
  )
}
