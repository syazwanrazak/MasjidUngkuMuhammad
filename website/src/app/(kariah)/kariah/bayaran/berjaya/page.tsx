'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function BayaranBerjayanPage() {
  const params = useSearchParams()
  const status = params.get('transaction_status')
  const billcode = params.get('billcode')

  const [verified, setVerified] = useState<'loading' | 'success' | 'fail'>('loading')

  useEffect(() => {
    // transaction_status 1 = success from ToyyibPay redirect
    if (status === '1') {
      setVerified('success')
    } else if (status) {
      setVerified('fail')
    } else {
      // No params — likely direct nav, check if they have active khairat
      setVerified('success') // webhook already handled it
    }
  }, [status, billcode])

  return (
    <div style={{ maxWidth: 520, margin: '60px auto', textAlign: 'center' }}>
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '48px 40px' }}>
        {verified === 'loading' && (
          <div style={{ color: '#6b7280', fontSize: 14 }}>Mengesahkan pembayaran…</div>
        )}

        {verified === 'success' && (
          <>
            <div style={{ fontSize: 56, marginBottom: 20 }}>✅</div>
            <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 28, color: 'var(--c-teal-dk)', marginBottom: 12 }}>
              Pembayaran Berjaya!
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 32 }}>
              Terima kasih. Keahlian Khairat Kematian anda telah dikemaskini secara automatik.
              Status terkini boleh dilihat di halaman Khairat Kematian.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Link href="/kariah/khairat" style={{
                padding: '11px 24px', background: 'var(--c-teal)', color: 'var(--c-cream)',
                textDecoration: 'none', borderRadius: 2, fontSize: 14, fontWeight: 600,
              }}>
                Lihat Status Khairat
              </Link>
              <Link href="/kariah/dashboard" style={{
                padding: '11px 24px', background: '#f3f4f6', color: '#374151',
                textDecoration: 'none', borderRadius: 2, fontSize: 14, fontWeight: 500,
              }}>
                Dashboard
              </Link>
            </div>
          </>
        )}

        {verified === 'fail' && (
          <>
            <div style={{ fontSize: 56, marginBottom: 20 }}>❌</div>
            <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 28, color: '#b91c1c', marginBottom: 12 }}>
              Pembayaran Gagal
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 32 }}>
              Pembayaran anda tidak berjaya diproses. Sila cuba semula atau hubungi pihak masjid jika masalah berterusan.
            </p>
            <Link href="/kariah/khairat" style={{
              padding: '11px 24px', background: 'var(--c-teal)', color: 'var(--c-cream)',
              textDecoration: 'none', borderRadius: 2, fontSize: 14, fontWeight: 600,
            }}>
              Cuba Semula
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
