'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getAllEvents, getAllAnnouncements, getGallery, getAllAduan } from '@/lib/firebase/firestore'

export default function AdminDashboard() {
  const { admin } = useAuth()
  const [counts, setCounts] = useState({ events: 0, announcements: 0, gallery: 0, aduanBaru: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAllEvents(), getAllAnnouncements(), getGallery(), getAllAduan()])
      .then(([events, ann, gal, aduan]) => setCounts({
        events: events.length,
        announcements: ann.length,
        gallery: gal.length,
        aduanBaru: aduan.filter(a => a.status === 'baru').length,
      }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Selamat pagi' : hour < 17 ? 'Selamat petang' : 'Selamat malam'

  const stats = [
    { label: 'Jumlah Program',  value: counts.events,        color: '#1F3A3D', icon: 'M7 3v3M17 3v3M4 9h16M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', href: '/admin/program' },
    { label: 'Pengumuman',      value: counts.announcements, color: '#B89455', icon: 'M15 17h5l-1.4-1.4A2 2 0 0 1 18 14V11a6 6 0 0 0-5-5.9V4a1 1 0 0 0-2 0v1.1A6 6 0 0 0 6 11v3a2 2 0 0 1-.6 1.4L4 17h5m4 0v1a3 3 0 0 1-6 0v-1m6 0H9', href: '/admin/pengumuman' },
    { label: 'Item Galeri',     value: counts.gallery,       color: '#5C6B3F', icon: 'M4 16l4.6-4.6a2 2 0 0 1 2.8 0L16 16m-2-2 1.6-1.6a2 2 0 0 1 2.8 0L20 14M14 8h.01M4 20h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z', href: '/admin/galeri' },
    { label: 'Aduan Baru',      value: counts.aduanBaru,     color: '#b91c1c', icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', href: '/admin/aduan' },
  ]

  const quickActions = [
    { label: 'Tambah Program Baru', href: '/admin/program/baru',    color: '#1F3A3D', icon: 'M12 5v14M5 12h14' },
    { label: 'Tulis Pengumuman',    href: '/admin/pengumuman/baru', color: '#B89455', icon: 'M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
    { label: 'Muat Naik Gambar',    href: '/admin/galeri',          color: '#5C6B3F', icon: 'M4 16l4.6-4.6a2 2 0 0 1 2.8 0L16 16m-2-2 1.6-1.6a2 2 0 0 1 2.8 0L20 14M14 8h.01M4 20h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z' },
    { label: 'Kemaskini Tetapan',   href: '/admin/tetapan',         color: '#6b7280', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' },
  ]

  return (
    <div>
      {/* ── Greeting header ── */}
      <div style={{ marginBottom: 36 }}>
        <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B89455', marginBottom: 6 }}>
          Panel Admin
        </p>
        <h1 style={{ fontSize: 30, fontFamily: 'var(--f-display)', fontWeight: 500, color: '#1F3A3D', marginBottom: 4 }}>
          {greeting}, {admin?.name?.split(' ')[0] ?? 'Admin'} 👋
        </h1>
        <p style={{ fontSize: 14, color: '#6b7280' }}>
          {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* ── Stats grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {stats.map(s => (
          <Link key={s.label} href={s.href} style={{ textDecoration: 'none' }}>
            <div
              style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: 10,
                padding: '20px 24px',
                borderLeft: `4px solid ${s.color}`,
                transition: 'box-shadow 0.2s, transform 0.15s',
                display: 'flex', alignItems: 'center', gap: 16,
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                el.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'
                el.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                el.style.boxShadow = 'none'
                el.style.transform = 'translateY(0)'
              }}
            >
              {/* Icon badge */}
              <div style={{
                width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                background: `${s.color}12`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={s.color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d={s.icon} />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4, fontWeight: 500 }}>{s.label}</div>
                <div style={{ fontSize: 32, fontFamily: 'var(--f-display)', fontWeight: 500, color: s.color, lineHeight: 1 }}>
                  {loading ? '—' : s.value}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Quick actions ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '24px 28px', marginBottom: 24 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 16, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Tindakan Pantas
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          {quickActions.map(a => (
            <Link
              key={a.label}
              href={a.href}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 14px', borderRadius: 8,
                border: `1px solid ${a.color}25`,
                background: `${a.color}06`,
                color: a.color, fontSize: 13, fontWeight: 600,
                textDecoration: 'none',
                transition: 'background 0.15s, border-color 0.15s',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                el.style.background = `${a.color}12`
                el.style.borderColor = `${a.color}50`
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                el.style.background = `${a.color}06`
                el.style.borderColor = `${a.color}25`
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d={a.icon} />
              </svg>
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Footer link ── */}
      <div style={{ textAlign: 'right' }}>
        <Link href="/" target="_blank" style={{
          fontSize: 13, color: '#1F3A3D', textDecoration: 'none',
          display: 'inline-flex', alignItems: 'center', gap: 5,
          opacity: 0.7, transition: 'opacity 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.7'}
        >
          Lihat laman awam
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
