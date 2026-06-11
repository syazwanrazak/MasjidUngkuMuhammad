'use client'
import { useState, useEffect } from 'react'
import { useKariahAuth } from '@/hooks/useKariahAuth'
import { getKhairat } from '@/lib/firebase/firestore'
import type { KhairatKematian } from '@/types'

const FEE = 30 // RM30.00

function fmtDate(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}
function daysLeft(ts: import('firebase/firestore').Timestamp) {
  return Math.ceil((ts.toMillis() - Date.now()) / 86400000)
}

export default function KariahKhairatPage() {
  const { kariah } = useKariahAuth()
  const [khairat, setKhairat] = useState<KhairatKematian | null | undefined>(undefined)
  const [paying, setPaying]   = useState(false)
  const [payError, setPayError] = useState('')

  useEffect(() => {
    if (!kariah) return
    getKhairat(kariah.uid).then(setKhairat).catch(() => setKhairat(null))
  }, [kariah])

  if (!kariah) return null

  const days = khairat ? daysLeft(khairat.tarikhTamat) : null
  const isNew = khairat === null
  const isExpired = !isNew && khairat && (khairat.status === 'tamat' || (days !== null && days <= 0))
  const isActive = khairat?.status === 'aktif' && days !== null && days > 0
  const isPending = khairat?.status === 'pending'

  async function handlePay() {
    setPayError('')
    setPaying(true)
    try {
      const res = await fetch('/api/toyyibpay/create-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kariahId: kariah!.uid,
          nama:     kariah!.nama,
          email:    kariah!.email,
          telefon:  kariah!.telefon,
          isRenewal: !isNew,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.billCode) throw new Error(data.error || 'Gagal mencipta bil.')
      // Redirect to ToyyibPay
      const base = process.env.NEXT_PUBLIC_TOYYIBPAY_SANDBOX === 'true'
        ? 'https://dev.toyyibpay.com'
        : 'https://toyyibpay.com'
      window.location.href = `${base}/${data.billCode}`
    } catch (err: unknown) {
      setPayError(err instanceof Error ? err.message : 'Ralat berlaku. Sila cuba semula.')
      setPaying(false)
    }
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', marginBottom: 4 }}>
        Khairat Kematian
      </h1>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 32 }}>
        Skim perlindungan kematian kariah Masjid Al-Itisam — yuran tahunan RM{FEE}.
      </p>

      {khairat === undefined ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Memuatkan…</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Status card */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 32 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 16 }}>STATUS KEAHLIAN</div>

            {isNew && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 22, color: 'var(--c-teal-dk)', marginBottom: 8 }}>Belum Berdaftar</h2>
                <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
                  Anda belum mendaftar dalam Skim Khairat Kematian. Bayar yuran tahunan RM{FEE} untuk memulakan perlindungan.
                </p>
              </div>
            )}

            {isPending && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fef9c3', borderRadius: 6, marginBottom: 20 }}>
                <span style={{ fontSize: 24 }}>⏳</span>
                <div>
                  <div style={{ fontWeight: 600, color: '#854d0e', fontSize: 14 }}>Pembayaran Sedang Diproses</div>
                  <div style={{ fontSize: 13, color: '#92400e', marginTop: 2 }}>Status akan dikemaskini secara automatik selepas pengesahan.</div>
                </div>
              </div>
            )}

            {isActive && khairat && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                <StatusItem label="Status" value={<span style={{ padding: '4px 12px', background: '#dcfce7', color: '#15803d', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>✓ Aktif</span>} />
                <StatusItem label="Tarikh Mula" value={fmtDate(khairat.tarikhMula)} />
                <StatusItem label="Tarikh Tamat" value={fmtDate(khairat.tarikhTamat)} />
                <StatusItem label="Baki" value={
                  <span style={{ fontWeight: 600, color: days! <= 30 ? '#b91c1c' : '#16a34a' }}>
                    {days} hari
                  </span>
                } />
                <StatusItem label="Jumlah Bayaran" value={`RM${khairat.jumlahBayaran}.00`} />
                <StatusItem label="Bilangan Penjanaan Semula" value={`${khairat.renewals}x`} />
              </div>
            )}

            {isExpired && khairat && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fee2e2', borderRadius: 6, marginBottom: 20 }}>
                  <span style={{ fontSize: 24 }}>❌</span>
                  <div>
                    <div style={{ fontWeight: 600, color: '#b91c1c', fontSize: 14 }}>Keahlian Telah Tamat</div>
                    <div style={{ fontSize: 13, color: '#991b1b', marginTop: 2 }}>Tamat pada {fmtDate(khairat.tarikhTamat)}. Sila renew untuk kekal dilindungi.</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  <StatusItem label="Tarikh Tamat" value={fmtDate(khairat.tarikhTamat)} />
                  <StatusItem label="Penjanaan Semula" value={`${khairat.renewals}x`} />
                </div>
              </>
            )}

            {/* Payment button */}
            {!isPending && (
              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 24 }}>
                {payError && (
                  <p style={{ fontSize: 13, color: '#dc2626', marginBottom: 12 }}>{payError}</p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>{isNew ? 'Yuran pendaftaran' : 'Yuran penjanaan semula'}</div>
                    <div style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>RM{FEE}.00 / tahun</div>
                  </div>
                  <button
                    onClick={handlePay}
                    disabled={paying}
                    style={{
                      padding: '14px 32px', fontSize: 15, fontWeight: 700,
                      background: paying ? '#9ca3af' : 'var(--c-teal)',
                      color: 'var(--c-cream)', border: 'none', borderRadius: 2,
                      cursor: paying ? 'not-allowed' : 'pointer',
                      letterSpacing: '0.04em', transition: 'background 0.2s',
                    }}
                  >
                    {paying ? 'Mengalihkan…' : isNew ? '💳 Daftar & Bayar' : '🔄 Renew Sekarang'}
                  </button>
                </div>
                <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 12 }}>
                  Pembayaran selamat melalui ToyyibPay (FPX / kad kredit). Status akan dikemaskini secara automatik.
                </p>
              </div>
            )}
          </div>

          {/* Info box */}
          <div style={{ background: 'var(--c-sand)', border: '1px solid var(--c-line)', borderRadius: 8, padding: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-teal)', letterSpacing: '0.08em', marginBottom: 12 }}>MANFAAT SKIM KHAIRAT KEMATIAN</div>
            {[
              'Bantuan kewangan kepada waris ahli yang meninggal dunia',
              'Pengurusan jenazah oleh pihak masjid',
              'Doa & solat jenazah berjemaah',
              'Rekod keahlian digital mudah diakses',
            ].map(b => (
              <div key={b} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10, fontSize: 13, color: 'var(--c-ink-2)' }}>
                <span style={{ color: 'var(--c-teal)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                {b}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatusItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>{value}</div>
    </div>
  )
}
