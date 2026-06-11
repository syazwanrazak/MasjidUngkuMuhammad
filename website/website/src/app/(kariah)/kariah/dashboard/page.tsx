'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useKariahAuth } from '@/hooks/useKariahAuth'
import { getKhairat } from '@/lib/firebase/firestore'
import type { KhairatKematian } from '@/types'

function daysLeft(ts: import('firebase/firestore').Timestamp): number {
  return Math.ceil((ts.toMillis() - Date.now()) / 86400000)
}

function fmtDate(ts: import('firebase/firestore').Timestamp): string {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function KariahDashboard() {
  const { kariah } = useKariahAuth()
  const [khairat, setKhairat] = useState<KhairatKematian | null | undefined>(undefined) // undefined = loading

  useEffect(() => {
    if (!kariah) return
    getKhairat(kariah.uid).then(setKhairat).catch(() => setKhairat(null))
  }, [kariah])

  if (!kariah) return null

  const hour = new Date().getHours()
  const salam = hour < 12 ? 'Selamat pagi' : hour < 17 ? 'Selamat petang' : 'Selamat malam'

  const days = khairat ? daysLeft(khairat.tarikhTamat) : null
  const expiringSoon = khairat?.status === 'aktif' && days !== null && days <= 30 && days > 0
  const expired = khairat?.status === 'tamat' || (days !== null && days <= 0)

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          {salam}, {kariah.nama.split(' ')[0]}
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
          {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Expiry warning banner */}
      {expiringSoon && (
        <div style={{ marginBottom: 24, padding: '14px 20px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <span style={{ fontSize: 13, color: '#854d0e', fontWeight: 500 }}>
              Keahlian Khairat Kematian anda akan tamat dalam <strong>{days} hari</strong> ({fmtDate(khairat!.tarikhTamat)}).
            </span>
          </div>
          <Link href="/kariah/khairat" style={{ fontSize: 12, fontWeight: 700, color: '#854d0e', textDecoration: 'none', whiteSpace: 'nowrap', padding: '6px 14px', border: '1px solid #fde047', borderRadius: 4 }}>
            Renew Sekarang
          </Link>
        </div>
      )}

      {expired && khairat && (
        <div style={{ marginBottom: 24, padding: '14px 20px', background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>❌</span>
            <span style={{ fontSize: 13, color: '#b91c1c', fontWeight: 500 }}>
              Keahlian Khairat Kematian anda telah <strong>tamat</strong>. Sila renew untuk kekal dilindungi.
            </span>
          </div>
          <Link href="/kariah/khairat" style={{ fontSize: 12, fontWeight: 700, color: '#b91c1c', textDecoration: 'none', whiteSpace: 'nowrap', padding: '6px 14px', border: '1px solid #fecaca', borderRadius: 4 }}>
            Renew Sekarang
          </Link>
        </div>
      )}

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>

        {/* Khairat card */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28, borderLeft: `4px solid ${khairat?.status === 'aktif' ? '#16a34a' : '#dc2626'}` }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 12 }}>KHAIRAT KEMATIAN</div>
          {khairat === undefined ? (
            <div style={{ fontSize: 14, color: '#9ca3af' }}>Memuatkan…</div>
          ) : khairat === null ? (
            <>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#6b7280', marginBottom: 16 }}>Belum Berdaftar</div>
              <Link href="/kariah/khairat" className="btn-teal" style={{ fontSize: 13, padding: '8px 18px', textDecoration: 'none', borderRadius: 2 }}>
                Daftar Sekarang
              </Link>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{
                  padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700,
                  background: khairat.status === 'aktif' ? '#dcfce7' : khairat.status === 'pending' ? '#fef9c3' : '#fee2e2',
                  color: khairat.status === 'aktif' ? '#15803d' : khairat.status === 'pending' ? '#854d0e' : '#b91c1c',
                }}>
                  {khairat.status === 'aktif' ? '✓ Aktif' : khairat.status === 'pending' ? '⏳ Pending' : '✗ Tamat'}
                </span>
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 6 }}>
                Tamat: <span style={{ fontWeight: 600, color: '#111827' }}>{fmtDate(khairat.tarikhTamat)}</span>
              </div>
              {days !== null && days > 0 && (
                <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
                  Baki: <span style={{ fontWeight: 600, color: days <= 30 ? '#b91c1c' : '#16a34a' }}>{days} hari</span>
                </div>
              )}
              <Link href="/kariah/khairat" style={{ fontSize: 13, color: 'var(--c-teal)', textDecoration: 'none', fontWeight: 600 }}>
                Lihat butiran →
              </Link>
            </>
          )}
        </div>

        {/* Profile card */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28, borderLeft: '4px solid var(--c-teal)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 12 }}>PROFIL SAYA</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#111827', marginBottom: 8 }}>{kariah.nama}</div>
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>📞 {kariah.telefon}</div>
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>✉️ {kariah.email}</div>
          <Link href="/kariah/profil" style={{ fontSize: 13, color: 'var(--c-teal)', textDecoration: 'none', fontWeight: 600 }}>
            Kemaskini profil →
          </Link>
        </div>

      </div>
    </div>
  )
}
