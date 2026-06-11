'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useVendorAuth } from '@/hooks/useVendorAuth'
import { getVendorTempahan } from '@/lib/firebase/firestore'
import type { SewaanTempahan } from '@/types'

const FASILITI_LABEL: Record<string, string> = {
  'dewan-itisam':   "Dewan I'tisam",
  'bilik-mesyuarat': 'Bilik Mesyuarat',
  'bilik-kelas':    'Bilik Kelas',
  'dewan-solat':    'Dewan Solat Aras 1',
}
const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  pending:  { bg: '#fef9c3', color: '#854d0e', label: 'Menunggu' },
  disahkan: { bg: '#dcfce7', color: '#15803d', label: 'Disahkan' },
  ditolak:  { bg: '#fee2e2', color: '#b91c1c', label: 'Ditolak' },
}

function fmtDate(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function VendorDashboard() {
  const { vendor } = useVendorAuth()
  const [tempahan, setTempahan] = useState<SewaanTempahan[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    if (!vendor) return
    getVendorTempahan(vendor.id)
      .then(setTempahan)
      .catch(() => setTempahan([]))
      .finally(() => setLoading(false))
  }, [vendor])

  if (!vendor) return null

  const hour = new Date().getHours()
  const salam = hour < 12 ? 'Selamat pagi' : hour < 17 ? 'Selamat petang' : 'Selamat malam'

  const upcoming = tempahan.filter(t => t.status === 'disahkan' && t.tarikh.toMillis() >= Date.now())
  const totalPendapatan = tempahan
    .filter(t => t.status === 'disahkan')
    .reduce((sum, t) => sum + (t.katering?.jumlahKatering ?? 0), 0)

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>
          {salam}, {vendor.nama}
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4, margin: 0 }}>
          {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* ── Pending status banner ── */}
      {vendor.status === 'pending' && (
        <div style={{ marginBottom: 28, padding: '20px 24px', background: '#fff', border: '2px solid #fde047', borderRadius: 8, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ fontSize: 32, flexShrink: 0 }}>⏳</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#854d0e', marginBottom: 6 }}>
              Permohonan Anda Sedang Disemak
            </div>
            <p style={{ fontSize: 13, color: '#92400e', lineHeight: 1.6, margin: 0 }}>
              Pihak masjid akan menyemak maklumat perniagaan anda dan menghubungi anda dalam masa 1–2 hari bekerja. Setelah diluluskan, anda boleh menambah menu dan profil anda akan dipaparkan kepada pengguna.
            </p>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a href="https://wa.me/60195526799" target="_blank" rel="noopener noreferrer"
                style={{ padding: '7px 14px', background: '#25D366', color: '#fff', borderRadius: 4, textDecoration: 'none', fontSize: 12, fontWeight: 600, display: 'inline-flex', gap: 6 }}>
                💬 WhatsApp Pejabat Masjid
              </a>
              <a href="tel:0378327876"
                style={{ padding: '7px 14px', background: '#f9fafb', color: '#374151', border: '1px solid #e5e7eb', borderRadius: 4, textDecoration: 'none', fontSize: 12, fontWeight: 600, display: 'inline-flex', gap: 6 }}>
                📞 03-7832 7876
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── Paused banner ── */}
      {vendor.status === 'paused' && (
        <div style={{ marginBottom: 28, padding: '16px 20px', background: '#f9fafb', border: '2px solid #d1d5db', borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 24 }}>⏸</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#374151' }}>Akaun Anda Sedang Ditangguh</div>
            <p style={{ fontSize: 13, color: '#6b7280', margin: '4px 0 0' }}>
              Profil anda tidak dipaparkan kepada pengguna buat masa ini. Hubungi pihak masjid untuk maklumat lanjut.
            </p>
          </div>
        </div>
      )}

      {/* ── Stats cards (active only) ── */}
      {vendor.status === 'active' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
          <StatCard
            icon="🍽️"
            label="Bilangan Menu"
            value={String(vendor.menu.length)}
            sub={vendor.menu.length === 0 ? 'Tambah menu sekarang' : 'menu tersedia'}
            accent="var(--c-teal)"
            linkHref="/vendor/profil"
            linkLabel="Urus Menu"
          />
          <StatCard
            icon="📅"
            label="Tempahan Akan Datang"
            value={String(upcoming.length)}
            sub="majlis disahkan"
            accent="#3b82f6"
            linkHref="/vendor/tempahan"
            linkLabel="Lihat Tempahan"
          />
          <StatCard
            icon="💰"
            label="Jumlah Pendapatan"
            value={`RM ${totalPendapatan.toLocaleString('ms-MY')}`}
            sub="daripada tempahan disahkan"
            accent="var(--c-brass)"
          />
          <StatCard
            icon="📊"
            label="Komisyon Masjid"
            value={`${vendor.komisyon}%`}
            sub="daripada setiap tempahan"
            accent="#8b5cf6"
          />
        </div>
      )}

      {/* ── Quick actions (active only) ── */}
      {vendor.status === 'active' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
          {/* Profile summary */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 16 }}>PROFIL VENDOR</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ padding: '4px 10px', background: '#dcfce7', color: '#15803d', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>✓ Aktif</span>
              {vendor.halalCert && <span style={{ padding: '4px 10px', background: '#f0fdf4', color: '#16a34a', borderRadius: 999, fontSize: 11, fontWeight: 700, border: '1px solid #86efac' }}>✓ HALAL</span>}
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 4 }}>{vendor.nama}</div>
            {vendor.deskripsi && <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8, lineHeight: 1.5 }}>{vendor.deskripsi}</p>}
            <div style={{ fontSize: 13, color: '#374151', marginBottom: 2 }}>📞 {vendor.telefon}</div>
            <div style={{ fontSize: 13, color: '#374151', marginBottom: 12 }}>👥 {vendor.minPax}–{vendor.maxPax} pax</div>
            <Link href="/vendor/profil" style={{ fontSize: 13, color: 'var(--c-teal)', fontWeight: 600, textDecoration: 'none' }}>
              Kemaskini profil →
            </Link>
          </div>

          {/* Recent bookings */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em' }}>TEMPAHAN TERKINI</div>
              <Link href="/vendor/tempahan" style={{ fontSize: 12, color: 'var(--c-teal)', fontWeight: 600, textDecoration: 'none' }}>Lihat semua</Link>
            </div>
            {loading ? (
              <div style={{ fontSize: 13, color: '#9ca3af' }}>Memuatkan…</div>
            ) : tempahan.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
                <p style={{ fontSize: 13, color: '#9ca3af' }}>Belum ada tempahan yang menggunakan perkhidmatan anda.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tempahan.slice(0, 4).map(t => {
                  const st = STATUS_STYLE[t.status]
                  return (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f9fafb', borderRadius: 6, border: '1px solid #f3f4f6' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{t.namaPemohon}</div>
                        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                          {fmtDate(t.tarikh)} · {FASILITI_LABEL[t.fasiliti] ?? t.fasiliti} · {t.katering?.bilPax ?? '—'} pax
                        </div>
                      </div>
                      <span style={{ padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color, whiteSpace: 'nowrap' }}>
                        {st.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu nudge for active vendor with no menus */}
      {vendor.status === 'active' && vendor.menu.length === 0 && (
        <div style={{ padding: '24px', background: '#fff', border: '2px dashed #d1d5db', borderRadius: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🍽️</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Tambah Menu Anda</div>
          <p style={{ fontSize: 13, color: '#6b7280', maxWidth: 360, margin: '0 auto 16px', lineHeight: 1.6 }}>
            Pengguna akan dapat melihat dan memilih menu anda semasa membuat tempahan. Tambah sekurang-kurangnya satu menu untuk menarik pelanggan.
          </p>
          <Link href="/vendor/profil"
            style={{ padding: '10px 24px', background: 'var(--c-teal)', color: 'var(--c-cream)', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
            + Tambah Menu Sekarang
          </Link>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon, label, value, sub, accent, linkHref, linkLabel,
}: {
  icon: string; label: string; value: string; sub: string; accent: string
  linkHref?: string; linkLabel?: string
}) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '20px 24px', borderLeft: `4px solid ${accent}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em' }}>{label}</div>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: '#111827', marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: linkHref ? 12 : 0 }}>{sub}</div>
      {linkHref && linkLabel && (
        <Link href={linkHref} style={{ fontSize: 12, color: accent, fontWeight: 600, textDecoration: 'none' }}>
          {linkLabel} →
        </Link>
      )}
    </div>
  )
}
