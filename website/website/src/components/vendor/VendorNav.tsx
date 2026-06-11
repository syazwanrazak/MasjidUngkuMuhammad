'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useVendorAuth } from '@/hooks/useVendorAuth'

const NAV = [
  { label: 'Dashboard',    href: '/vendor/dashboard' },
  { label: 'Profil & Menu', href: '/vendor/profil' },
  { label: 'Tempahan',     href: '/vendor/tempahan' },
]

const STATUS_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  pending: { label: '⏳ Menunggu Kelulusan', bg: 'rgba(254,243,199,0.15)', color: '#fde047' },
  active:  { label: '✓ Aktif',              bg: 'rgba(134,239,172,0.15)', color: '#86efac' },
  paused:  { label: '⏸ Ditangguh',          bg: 'rgba(209,213,219,0.15)', color: '#d1d5db' },
}

export function VendorNav() {
  const pathname = usePathname()
  const router   = useRouter()
  const { vendor, logout } = useVendorAuth()

  async function handleLogout() {
    await logout()
    router.push('/vendor/login')
  }

  const badge = vendor ? STATUS_BADGE[vendor.status] : null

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
        {/* Logo + Portal label */}
        <Link href="/vendor/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginRight: 32 }}>
          <img src="/logo.png" alt="Al-Itisam" style={{ height: 36, width: 'auto' }} />
          <div>
            <div style={{ fontFamily: 'var(--f-display)', fontSize: 15, color: 'var(--c-cream)', fontWeight: 500, lineHeight: 1 }}>
              Portal Vendor
            </div>
            <div style={{ fontSize: 10, color: 'rgba(245,239,227,0.5)', letterSpacing: '0.08em' }}>
              MASJID AL-ITISAM
            </div>
          </div>
        </Link>

        {/* Nav links — only show if vendor is active */}
        <nav style={{ display: 'flex', gap: 4, flex: 1 }}>
          {vendor?.status === 'active' && NAV.map(item => {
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
          {vendor?.status !== 'active' && NAV.filter(n => n.href === '/vendor/dashboard').map(item => {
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

        {/* Status badge + vendor name + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {badge && (
            <span style={{
              padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
              background: badge.bg, color: badge.color, letterSpacing: '0.04em',
            }}>
              {badge.label}
            </span>
          )}
          {vendor && (
            <span style={{ fontSize: 13, color: 'rgba(245,239,227,0.6)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {vendor.nama}
            </span>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: '6px 14px', fontSize: 12, fontWeight: 600, borderRadius: 2, cursor: 'pointer',
              border: '1px solid rgba(245,239,227,0.25)', background: 'transparent',
              color: 'rgba(245,239,227,0.65)', letterSpacing: '0.06em', transition: 'all 0.15s',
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
