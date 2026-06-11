'use client'
import { useState, useEffect } from 'react'
import { useVendorAuth } from '@/hooks/useVendorAuth'
import { getVendorTempahan } from '@/lib/firebase/firestore'
import type { SewaanTempahan } from '@/types'

const FASILITI_LABEL: Record<string, string> = {
  'dewan-itisam':    "Dewan I'tisam (Aras 1)",
  'bilik-mesyuarat': 'Bilik Mesyuarat',
  'bilik-kelas':     'Bilik Kelas',
  'dewan-solat':     'Dewan Solat Aras 1',
}
const JENIS_LABEL: Record<string, string> = {
  kenduri:      'Kenduri',
  nikah:        'Nikah & Resepsi',
  aqiqah:       'Aqiqah',
  'majlis-rasmi': 'Majlis Rasmi',
  'lain-lain':  'Lain-lain',
}
const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  pending:  { bg: '#fef9c3', color: '#854d0e', label: '⏳ Menunggu' },
  disahkan: { bg: '#dcfce7', color: '#15803d', label: '✓ Disahkan' },
  ditolak:  { bg: '#fee2e2', color: '#b91c1c', label: '✗ Ditolak' },
}

function fmtDate(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtRM(n: number) {
  return `RM ${n.toLocaleString('ms-MY')}`
}

type FilterStatus = 'semua' | 'pending' | 'disahkan' | 'ditolak'

export default function VendorTempahanPage() {
  const { vendor } = useVendorAuth()
  const [tempahan, setTempahan]     = useState<SewaanTempahan[]>([])
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState<FilterStatus>('semua')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    if (!vendor) return
    getVendorTempahan(vendor.id)
      .then(setTempahan)
      .catch(() => setTempahan([]))
      .finally(() => setLoading(false))
  }, [vendor])

  if (!vendor) return null

  const filtered = filter === 'semua' ? tempahan : tempahan.filter(t => t.status === filter)

  const totalKatering = tempahan
    .filter(t => t.status === 'disahkan')
    .reduce((s, t) => s + (t.katering?.jumlahKatering ?? 0), 0)

  const totalKomisyon = tempahan
    .filter(t => t.status === 'disahkan')
    .reduce((s, t) => s + (t.katering?.komisyonMasjid ?? 0), 0)

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>
          Tempahan Saya
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
          Semua majlis yang menggunakan perkhidmatan katering {vendor.nama}.
        </p>
      </div>

      {/* Summary cards */}
      {tempahan.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Jumlah Tempahan', value: String(tempahan.length), color: 'var(--c-teal)' },
            { label: 'Disahkan', value: String(tempahan.filter(t => t.status === 'disahkan').length), color: '#16a34a' },
            { label: 'Pendapatan Katering', value: fmtRM(totalKatering), color: 'var(--c-brass)' },
            { label: `Komisyon Masjid (${vendor.komisyon}%)`, value: fmtRM(totalKomisyon), color: '#7c3aed' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6, padding: '16px 20px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {(['semua', 'pending', 'disahkan', 'ditolak'] as FilterStatus[]).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1.5px solid',
              borderColor: filter === f ? 'var(--c-teal)' : '#e5e7eb',
              background: filter === f ? 'var(--c-teal)' : '#fff',
              color: filter === f ? '#fff' : '#6b7280',
              textTransform: 'capitalize',
            }}>
            {f === 'semua' ? 'Semua' : f === 'pending' ? 'Menunggu' : f === 'disahkan' ? 'Disahkan' : 'Ditolak'}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan tempahan…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <p style={{ fontSize: 14, color: '#6b7280' }}>
              {filter === 'semua'
                ? 'Belum ada tempahan yang menggunakan perkhidmatan anda.'
                : `Tiada tempahan berstatus "${filter === 'pending' ? 'Menunggu' : filter === 'disahkan' ? 'Disahkan' : 'Ditolak'}".`}
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((t, i) => {
              const st = STATUS_STYLE[t.status]
              const isExpanded = expandedId === t.id
              const isPast = t.tarikh.toMillis() < Date.now()
              return (
                <div key={t.id}>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center',
                    padding: '16px 20px',
                    borderBottom: i < filtered.length - 1 && !isExpanded ? '1px solid #f3f4f6' : 'none',
                    background: isExpanded ? '#f9fafb' : 'transparent',
                  }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      {/* Date block */}
                      <div style={{ flexShrink: 0, textAlign: 'center', minWidth: 58 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.04em' }}>
                          {t.tarikh.toDate().toLocaleDateString('ms-MY', { month: 'short' }).toUpperCase()}
                        </div>
                        <div style={{ fontSize: 28, fontWeight: 700, color: isPast ? '#9ca3af' : 'var(--c-teal-dk)', lineHeight: 1 }}>
                          {t.tarikh.toDate().getDate()}
                        </div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>
                          {t.tarikh.toDate().getFullYear()}
                        </div>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                          <span style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>{t.namaPemohon}</span>
                          <span style={{ padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                          {t.jenisAcara && (
                            <span style={{ padding: '3px 8px', borderRadius: 999, fontSize: 11, background: '#f3f4f6', color: '#374151' }}>
                              {JENIS_LABEL[t.jenisAcara] ?? t.jenisAcara}
                            </span>
                          )}
                          {isPast && t.status === 'disahkan' && (
                            <span style={{ fontSize: 11, color: '#9ca3af' }}>• Selesai</span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: '#6b7280', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <span>🏛️ {FASILITI_LABEL[t.fasiliti] ?? t.fasiliti}</span>
                          <span>⏱ {t.waktuMula} · {t.tempoh === '5jam' ? '5 Jam' : '10 Jam'}</span>
                          {t.katering && <span>👥 {t.katering.bilPax} pax</span>}
                          {t.katering && <span>🍽️ {t.katering.menuNama}</span>}
                        </div>
                        {t.katering && (
                          <div style={{ marginTop: 6, fontSize: 13 }}>
                            <span style={{ fontWeight: 600, color: 'var(--c-teal)' }}>{fmtRM(t.katering.jumlahKatering)}</span>
                            <span style={{ color: '#9ca3af', fontSize: 11 }}> katering · komisyon {fmtRM(t.katering.komisyonMasjid)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      {t.telefon && (
                        <a href={`tel:${t.telefon}`}
                          style={{ padding: '6px 12px', background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 12, fontWeight: 500, textDecoration: 'none' }}>
                          📞
                        </a>
                      )}
                      <button onClick={() => setExpandedId(isExpanded ? null : t.id)}
                        style={{ padding: '6px 12px', background: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
                        {isExpanded ? 'Tutup' : 'Detail'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail row */}
                  {isExpanded && (
                    <div style={{ padding: '16px 24px 20px', background: '#f9fafb', borderBottom: i < filtered.length - 1 ? '1px solid #e5e7eb' : 'none' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 8 }}>MAKLUMAT PEMOHON</div>
                          <div style={{ fontSize: 13, color: '#111827', fontWeight: 600, marginBottom: 2 }}>{t.namaPemohon}</div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>📞 {t.telefon}</div>
                          {t.email && <div style={{ fontSize: 12, color: '#6b7280' }}>✉️ {t.email}</div>}
                          {t.tujuan && <div style={{ fontSize: 12, color: '#374151', marginTop: 6, lineHeight: 1.5 }}>💬 {t.tujuan}</div>}
                        </div>
                        {t.katering && (
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 8 }}>MAKLUMAT KATERING</div>
                            <div style={{ fontSize: 13, color: '#111827', marginBottom: 2 }}>Menu: <strong>{t.katering.menuNama}</strong></div>
                            <div style={{ fontSize: 13, color: '#374151', marginBottom: 2 }}>Bil Pax: <strong>{t.katering.bilPax} orang</strong></div>
                            <div style={{ fontSize: 13, color: '#374151', marginBottom: 2 }}>Harga: <strong>RM{t.katering.hargaPerPax}/pax</strong></div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-teal)', marginTop: 4 }}>
                              Jumlah: {fmtRM(t.katering.jumlahKatering)}
                            </div>
                            <div style={{ fontSize: 12, color: '#7c3aed', marginTop: 2 }}>
                              Komisyon Masjid: {fmtRM(t.katering.komisyonMasjid)}
                            </div>
                          </div>
                        )}
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 8 }}>TARIKH & MASA</div>
                          <div style={{ fontSize: 13, color: '#111827', marginBottom: 2 }}>📅 {fmtDate(t.tarikh)}</div>
                          <div style={{ fontSize: 13, color: '#374151', marginBottom: 2 }}>⏱ Mula {t.waktuMula}</div>
                          <div style={{ fontSize: 13, color: '#374151' }}>⌛ {t.tempoh === '5jam' ? '5 Jam' : '10 Jam'}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
