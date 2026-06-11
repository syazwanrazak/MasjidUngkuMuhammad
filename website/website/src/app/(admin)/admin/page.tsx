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

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          {greeting}, {admin?.name?.split(' ')[0] ?? 'Admin'}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--c-muted)', marginTop: 4 }}>
          {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 40 }}>
        {[
          { label: 'Jumlah Program', value: counts.events, color: 'var(--c-teal)', href: '/admin/program' },
          { label: 'Pengumuman', value: counts.announcements, color: 'var(--c-brass)', href: '/admin/pengumuman' },
          { label: 'Item Galeri', value: counts.gallery, color: 'var(--c-olive)', href: '/admin/galeri' },
          { label: 'Aduan Baru', value: counts.aduanBaru, color: '#b91c1c', href: '/admin/aduan' },
        ].map(s => (
          <Link key={s.label} href={s.href} style={{ textDecoration: 'none' }}>
            <div style={{
              background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '24px',
              borderLeft: `3px solid ${s.color}`, transition: 'box-shadow 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
            >
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 36, fontFamily: 'var(--f-display)', fontWeight: 500, color: s.color }}>
                {loading ? '—' : s.value}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '28px' }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 20 }}>Tindakan Pantas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          {[
            { label: 'Tambah Program Baru', href: '/admin/program/baru', color: 'var(--c-teal)' },
            { label: 'Tulis Pengumuman', href: '/admin/pengumuman/baru', color: 'var(--c-brass)' },
            { label: 'Muat Naik Gambar', href: '/admin/galeri', color: 'var(--c-olive)' },
            { label: 'Kemaskini Tetapan', href: '/admin/tetapan', color: '#6b7280' },
          ].map(a => (
            <Link key={a.label} href={a.href} style={{
              display: 'block', padding: '14px 16px', borderRadius: 6,
              border: `1px solid ${a.color}30`, background: `${a.color}08`,
              color: a.color, fontSize: 13, fontWeight: 600, textDecoration: 'none',
              transition: 'background 0.15s',
            }}>
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* View site link */}
      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <Link href="/" target="_blank" style={{ fontSize: 13, color: 'var(--c-teal)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          Lihat laman awam
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
        </Link>
      </div>
    </div>
  )
}
