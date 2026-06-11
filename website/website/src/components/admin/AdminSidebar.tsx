'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

const NAV = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: 'M3 12l9-9 9 9M5 10v9a1 1 0 0 0 1 1h4v-5h4v5h4a1 1 0 0 0 1-1v-9',
  },
  {
    label: 'Program',
    href: '/admin/program',
    icon: 'M7 3v3M17 3v3M4 9h16M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  },
  {
    label: 'Pengumuman',
    href: '/admin/pengumuman',
    icon: 'M15 17h5l-1.4-1.4A2 2 0 0 1 18 14V11a6 6 0 0 0-5-5.9V4a1 1 0 0 0-2 0v1.1A6 6 0 0 0 6 11v3a2 2 0 0 1-.6 1.4L4 17h5m4 0v1a3 3 0 0 1-6 0v-1m6 0H9',
  },
  {
    label: 'Jenazah',
    href: '/admin/jenazah',
    icon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z',
  },
  {
    label: 'Galeri',
    href: '/admin/galeri',
    icon: 'M4 16l4.6-4.6a2 2 0 0 1 2.8 0L16 16m-2-2 1.6-1.6a2 2 0 0 1 2.8 0L20 14M14 8h.01M4 20h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z',
  },
  {
    label: 'Sukarelawan',
    href: '/admin/sukarelawan',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  {
    label: 'Sewaan',
    href: '/admin/sewaan',
    icon: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
  },
  {
    label: 'Vendor',
    href: '/admin/vendor-katering',
    icon: 'M3 6h18M3 12h18M3 18h18M9 3v18M15 3v18M3 3h18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
  },
  {
    label: 'Kariah',
    href: '/admin/kariah',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  {
    label: 'Khairat',
    href: '/admin/khairat-kematian',
    icon: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  },
  {
    label: 'Aduan',
    href: '/admin/aduan',
    icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  },
  {
    label: 'Sumbangan',
    href: '/admin/sumbangan',
    icon: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  },
  {
    label: 'Tetapan',
    href: '/admin/tetapan',
    icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  },
  {
    label: 'Pengguna',
    href: '/admin/pengguna',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    superadminOnly: true,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { admin, logout } = useAuth()
  const router = useRouter()

  async function handleLogout() {
    await logout()
    router.push('/auth/login')
  }

  const visibleNav = NAV.filter(n => !n.superadminOnly || admin?.role === 'superadmin')

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: 240, zIndex: 30,
      background: 'var(--c-teal-dk)', color: 'var(--c-cream)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(245,239,227,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <img src="/logo.png" alt="Masjid Al-Itisam" style={{ height: 88, width: 'auto' }} />
        <div style={{ fontSize: 9, letterSpacing: '0.16em', opacity: 0.6, textTransform: 'uppercase' }}>Panel Admin</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        {visibleNav.map(item => {
          const active = item.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 12px', borderRadius: 3, marginBottom: 4,
              fontSize: 13, fontWeight: 500, textDecoration: 'none',
              background: active ? 'rgba(245,239,227,0.1)' : 'transparent',
              color: active ? 'var(--c-cream)' : 'rgba(245,239,227,0.55)',
              transition: 'all 0.15s',
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(245,239,227,0.1)' }}>
        {admin && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-cream)' }}>{admin.name}</div>
            <div style={{ fontSize: 10, color: 'rgba(245,239,227,0.5)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {admin.role}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          style={{
            width: '100%', padding: '10px', fontSize: 12, fontWeight: 600,
            border: '1px solid rgba(245,239,227,0.2)', borderRadius: 2,
            background: 'transparent', color: 'rgba(245,239,227,0.6)',
            cursor: 'pointer', letterSpacing: '0.08em', textTransform: 'uppercase',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.background = 'rgba(245,239,227,0.08)'
            el.style.color = 'var(--c-cream)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.background = 'transparent'
            el.style.color = 'rgba(245,239,227,0.6)'
          }}
        >
          Log Keluar
        </button>
      </div>
    </aside>
  )
}
