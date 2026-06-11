'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import { getVisitorCount, recordVisit } from '@/lib/firebase/firestore'

const LINKS = [
  {
    heading: 'Lawati',
    items: [
      { label: 'Waktu Solat', href: '/waktu-solat' },
      { label: 'Khutbah Jumaat', href: '/pengumuman' },
      { label: 'Program', href: '/program' },
      { label: 'Galeri', href: '/galeri' },
    ],
  },
  {
    heading: 'Beri',
    items: [
      { label: 'Sumbangan', href: '/sumbangan' },
      { label: 'Zakat', href: '/sumbangan' },
      { label: 'Wakaf', href: '/sumbangan' },
      { label: 'Sukarelawan', href: '/hubungi' },
    ],
  },
  {
    heading: 'Tentang',
    items: [
      { label: 'Imam & AJK', href: '/tentang' },
      { label: 'Program', href: '/program' },
      { label: 'Hubungi', href: '/hubungi' },
      { label: 'Pengumuman', href: '/pengumuman' },
    ],
  },
]

export function Footer() {
  const [visitorCount, setVisitorCount] = useState<number | null>(null)

  useEffect(() => {
    async function init() {
      try {
        if (!sessionStorage.getItem('visited')) {
          sessionStorage.setItem('visited', '1')
          await recordVisit()
        }
        const count = await getVisitorCount()
        setVisitorCount(count)
      } catch {
        // silently fail — counter is non-critical
      }
    }
    init()
  }, [])

  return (
    <footer className="footer-root" style={{ background: 'var(--c-cream)', padding: 'clamp(40px, 6vw, 60px) clamp(20px, 5vw, 56px) 36px', borderTop: '1px solid var(--c-line)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 40, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', width: 36, height: 36 }}>
              <StarKhatam size={36} color="var(--c-ink)" stroke={1.4} />
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--f-display)', fontSize: 14, color: 'var(--c-ink)', fontWeight: 500,
              }}>ا</div>
            </div>
            <div style={{ lineHeight: 1 }}>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 500 }}>Ungku Muhammad</div>
              <div style={{ fontSize: 9, letterSpacing: '0.18em', opacity: 0.7, marginTop: 3, textTransform: 'uppercase' }}>Masjid Jamek · Komuniti</div>
            </div>
          </div>
          <p style={{ marginTop: 18, color: 'var(--c-muted)', fontSize: 13, maxWidth: 300, lineHeight: 1.6 }}>
            Jalan Skudai Kiri, Batu 4½,<br />
            81200 Johor Bahru, Johor.<br />
            Pintu dibuka dari Subuh hingga Isyak, setiap hari, untuk semua.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 56, fontSize: 13, flexWrap: 'wrap' }}>
          {LINKS.map(group => (
            <div key={group.heading}>
              <div style={{ fontWeight: 600, marginBottom: 12 }}>{group.heading}</div>
              {group.items.map(it => (
                <Link key={it.label} href={it.href} style={{
                  display: 'block', color: 'var(--c-muted)', padding: '4px 0',
                  textDecoration: 'none', transition: 'color 0.2s',
                }}>
                  {it.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="footer-bottom" style={{
        marginTop: 48, paddingTop: 22, borderTop: '1px solid var(--c-line)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--c-muted)',
        flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span>© 1447H · Masjid Jamek Ungku Muhammad</span>
          {visitorCount !== null && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, opacity: 0.65 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              {visitorCount.toLocaleString('ms-MY')} pelawat
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <a href="https://www.facebook.com/MasjidJamekUngkuMuhamadSkudaiKiri/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style={{ color: 'var(--c-muted)', transition: 'color 0.2s', display: 'flex' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-teal)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-muted)'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>
          </a>
          <a href="https://www.instagram.com/masjid_ungku_mohd_official/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{ color: 'var(--c-muted)', transition: 'color 0.2s', display: 'flex' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-teal)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-muted)'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
          </a>
        </div>
        <span>Reka dengan kasih sayang · Built with rahmah</span>
      </div>
    </footer>
  )
}
