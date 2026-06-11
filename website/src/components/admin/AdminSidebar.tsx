'use client'
import { useState, useEffect } from 'react'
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
    label: 'Khutbah',
    href: '/admin/khutbah',
    icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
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
    label: 'Kata Laluan',
    href: '/admin/kata-laluan',
    icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  },
  {
    label: 'Pengguna',
    href: '/admin/pengguna',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    superadminOnly: true,
  },
]

interface AdminSidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function AdminSidebar({ collapsed, onToggle }: AdminSidebarProps) {
  const pathname = usePathname()
  const { admin, logout } = useAuth()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hoveredTooltip, setHoveredTooltip] = useState<{ label: string; top: number } | null>(null)

  // Close sidebar whenever the route changes (user tapped a nav link)
  useEffect(() => { setMobileOpen(false) }, [pathname])

  // Lock body scroll while drawer is open on mobile
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  async function handleLogout() {
    await logout()
    router.push('/auth/login')
  }

  const visibleNav = NAV.filter(n => !n.superadminOnly || admin?.role === 'superadmin')

  const sidebarWidth = collapsed ? 64 : 240

  return (
    <>
      {/* ── Hamburger (mobile only — shown via CSS) ── */}
      <button
        className="admin-burger"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu"
        style={{
          display: 'none', /* CSS overrides to flex on mobile */
          position: 'fixed', top: 12, left: 12, zIndex: 40,
          width: 44, height: 44, borderRadius: 6,
          background: 'var(--c-teal-dk)', border: 'none',
          cursor: 'pointer', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-cream)" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* ── Backdrop overlay (mobile only, when open) ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 35,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`admin-sidebar${mobileOpen ? ' admin-sidebar-open' : ''}`}
        style={{
          position: 'fixed', left: 0, top: 0, bottom: 0,
          width: sidebarWidth,
          zIndex: 36,
          background: 'var(--c-teal-dk)', color: 'var(--c-cream)',
          display: 'flex', flexDirection: 'column',
          transition: 'width 0.25s ease, transform 0.25s ease',
          overflow: 'hidden',
        }}
      >
        {/* ── Header: logo + collapse toggle ── */}
        <div style={{
          padding: collapsed ? '20px 0' : '20px 24px',
          borderBottom: '1px solid rgba(245,239,227,0.1)',
          display: 'flex',
          flexDirection: collapsed ? 'column' : 'column',
          alignItems: 'center',
          gap: 8,
          position: 'relative',
          minHeight: collapsed ? 90 : 120,
          justifyContent: 'center',
        }}>
          {/* Close button — visible only on mobile via CSS */}
          <button
            className="admin-sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            style={{
              display: 'none', /* CSS overrides to flex on mobile */
              position: 'absolute', top: 10, right: 10,
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(245,239,227,0.1)', border: 'none',
              cursor: 'pointer', alignItems: 'center', justifyContent: 'center',
              color: 'var(--c-cream)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Logo */}
          <img
            src="/logo.png"
            alt="Masjid Ungku Muhammad"
            style={{
              height: collapsed ? 36 : 72,
              width: 'auto',
              transition: 'height 0.25s ease',
            }}
          />

          {/* "Panel Admin" label — hidden when collapsed */}
          {!collapsed && (
            <div style={{
              fontSize: 9, letterSpacing: '0.16em',
              opacity: 0.6, textTransform: 'uppercase',
            }}>
              Panel Admin
            </div>
          )}

          {/* Desktop collapse/expand toggle button — hidden on mobile via CSS */}
          <button
            className="admin-collapse-btn"
            onClick={onToggle}
            aria-label={collapsed ? 'Buka panel' : 'Tutup panel'}
            title={collapsed ? 'Buka panel' : 'Tutup panel'}
            style={{
              marginTop: 4,
              width: 28, height: 28, borderRadius: '50%',
              background: 'rgba(245,239,227,0.08)',
              border: '1px solid rgba(245,239,227,0.15)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'rgba(245,239,227,0.7)',
              transition: 'background 0.15s, color 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.background = 'rgba(245,239,227,0.18)'
              el.style.color = 'var(--c-cream)'
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.background = 'rgba(245,239,227,0.08)'
              el.style.color = 'rgba(245,239,227,0.7)'
            }}
          >
            {/* Chevron rotates based on collapsed state */}
            <svg
              width="14" height="14"
              viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ transition: 'transform 0.25s ease', transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>

        {/* ── Nav links ── */}
        <nav style={{ flex: 1, padding: collapsed ? '16px 0' : '16px 12px', overflowY: 'auto', overflowX: 'hidden' }}>
          {visibleNav.map(item => {
            const active = item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onMouseEnter={e => {
                  if (collapsed) {
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
                    setHoveredTooltip({ label: item.label, top: rect.top + rect.height / 2 })
                  }
                }}
                onMouseLeave={() => setHoveredTooltip(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: collapsed ? 0 : 12,
                  padding: collapsed ? '11px 0' : '11px 12px',
                  borderRadius: 3,
                  marginBottom: 4,
                  fontSize: 13, fontWeight: 500, textDecoration: 'none',
                  background: active ? 'rgba(245,239,227,0.1)' : 'transparent',
                  color: active ? 'var(--c-cream)' : 'rgba(245,239,227,0.55)',
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                <svg
                  width="17" height="17" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <path d={item.icon} />
                </svg>

                {/* Label — fades out when collapsed */}
                <span style={{
                  opacity: collapsed ? 0 : 1,
                  maxWidth: collapsed ? 0 : 200,
                  transition: 'opacity 0.2s ease, max-width 0.25s ease',
                  overflow: 'hidden',
                  display: 'inline-block',
                }}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>

        {/* ── User info + logout ── */}
        <div style={{
          padding: collapsed ? '16px 0' : '16px 24px',
          borderTop: '1px solid rgba(245,239,227,0.1)',
          display: 'flex', flexDirection: 'column',
          alignItems: collapsed ? 'center' : 'stretch',
          gap: 12,
        }}>
          {admin && !collapsed && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-cream)' }}>{admin.name}</div>
              <div style={{ fontSize: 10, color: 'rgba(245,239,227,0.5)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {admin.role}
              </div>
            </div>
          )}

          {/* Logout — full button when expanded, icon-only when collapsed */}
          <button
            onClick={handleLogout}
            title="Log Keluar"
            style={{
              width: collapsed ? 36 : '100%',
              height: collapsed ? 36 : 'auto',
              padding: collapsed ? 0 : '10px',
              fontSize: 12, fontWeight: 600,
              border: '1px solid rgba(245,239,227,0.2)', borderRadius: collapsed ? '50%' : 2,
              background: 'transparent', color: 'rgba(245,239,227,0.6)',
              cursor: 'pointer', letterSpacing: collapsed ? 0 : '0.08em',
              textTransform: 'uppercase',
              transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 8,
              overflow: 'hidden',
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
            {/* Logout icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            {!collapsed && 'Log Keluar'}
          </button>
        </div>
      </aside>

      {/* Floating tooltip for collapsed nav items */}
      {collapsed && hoveredTooltip && (
        <div
          style={{
            position: 'fixed',
            left: 72,
            top: hoveredTooltip.top,
            transform: 'translateY(-50%)',
            background: 'rgba(15,30,32,0.97)',
            color: 'var(--c-cream)',
            padding: '5px 11px',
            borderRadius: 4,
            fontSize: 12,
            fontWeight: 500,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 200,
            boxShadow: '0 2px 10px rgba(0,0,0,0.35)',
            border: '1px solid rgba(245,239,227,0.12)',
          }}
        >
          {hoveredTooltip.label}
        </div>
      )}

      {/* Inline CSS for mobile overrides & collapse button visibility */}
      <style>{`
        @media (max-width: 768px) {
          .admin-burger { display: flex !important; }
          .admin-sidebar-close { display: flex !important; }
          .admin-collapse-btn { display: none !important; }
          .admin-sidebar {
            transform: translateX(-100%) !important;
            width: 240px !important;
          }
          .admin-sidebar.admin-sidebar-open {
            transform: translateX(0) !important;
          }
        }
        @media (min-width: 769px) {
          .admin-burger { display: none !important; }
        }
      `}</style>
    </>
  )
}
