'use client'
import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import {
  type ZakatJenis, type HasilZakat,
  DEFAULT_HARGA_EMAS, DEFAULT_HARGA_PERAK,
  NISAB_EMAS_GRAM, NISAB_PERAK_GRAM,
  hitungZakatPendapatan, hitungZakatSimpanan,
  hitungZakatEmas, hitungZakatPerak,
  hitungZakatKWSP, hitungZakatPerniagaan,
} from '@/lib/zakat/calculate'

const JENIS: { id: ZakatJenis; label: string; icon: string; sub: string }[] = [
  { id: 'pendapatan',  label: 'Pendapatan',  icon: '💼', sub: 'Gaji & upah bulanan' },
  { id: 'simpanan',    label: 'Simpanan',    icon: '🏦', sub: 'Wang simpanan / deposit' },
  { id: 'emas',        label: 'Emas',        icon: '✨', sub: 'Emas & barang kemas' },
  { id: 'perak',       label: 'Perak',       icon: '🪙', sub: 'Perak simpanan' },
  { id: 'kwsp',        label: 'KWSP',        icon: '📋', sub: 'Pengeluaran KWSP' },
  { id: 'perniagaan',  label: 'Perniagaan',  icon: '🏪', sub: 'Keuntungan perniagaan' },
]

function fmt(n: number) {
  return n.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function InputField({
  label, value, onChange, prefix = 'RM', suffix, hint, min = 0,
}: {
  label: string; value: string; onChange: (v: string) => void
  prefix?: string; suffix?: string; hint?: string; min?: number
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--c-ink)', marginBottom: 6 }}>
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--c-line)', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
        {prefix && (
          <span style={{ padding: '0 14px', fontSize: 13, color: 'var(--c-muted)', borderRight: '1px solid var(--c-line)', lineHeight: '48px', background: 'var(--c-sand)', flexShrink: 0 }}>
            {prefix}
          </span>
        )}
        <input
          type="number"
          min={min}
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            flex: 1, padding: '0 14px', height: 48, fontSize: 15, border: 'none', outline: 'none',
            background: 'transparent', color: 'var(--c-ink)', fontFamily: 'var(--f-body)',
          }}
          placeholder="0"
        />
        {suffix && (
          <span style={{ padding: '0 14px', fontSize: 13, color: 'var(--c-muted)', borderLeft: '1px solid var(--c-line)', lineHeight: '48px', background: 'var(--c-sand)', flexShrink: 0 }}>
            {suffix}
          </span>
        )}
      </div>
      {hint && <p style={{ fontSize: 11, color: 'var(--c-muted)', marginTop: 5, lineHeight: 1.4 }}>{hint}</p>}
    </div>
  )
}

function ResultCard({ hasil, jenis }: { hasil: HasilZakat; jenis: ZakatJenis }) {
  const isWajib = hasil.wajib
  return (
    <div style={{
      borderRadius: 16,
      border: isWajib ? '2px solid var(--c-brass)' : '1.5px solid var(--c-line)',
      background: isWajib ? 'rgba(184,148,85,0.06)' : 'var(--c-sand)',
      padding: '28px 28px 24px',
      marginTop: 8,
    }}>
      {/* Status pill */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '4px 14px', borderRadius: 999, marginBottom: 18,
        background: isWajib ? 'var(--c-brass)' : 'var(--c-teal)',
        color: 'var(--c-cream)', fontSize: 12, fontWeight: 700, letterSpacing: '0.05em',
      }}>
        <span>{isWajib ? '✓' : '✗'}</span>
        {isWajib ? 'ZAKAT WAJIB DIBAYAR' : 'BELUM MENCAPAI NISAB'}
      </div>

      {isWajib ? (
        <>
          {/* Main amount */}
          <div style={{ marginBottom: 20 }}>
            {jenis === 'pendapatan' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 2 }}>Zakat sebulan</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 40, color: 'var(--c-brass)', lineHeight: 1 }}>
                    RM {fmt(hasil.zakatSebulan)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 2 }}>Zakat setahun</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 28, color: 'var(--c-teal)', lineHeight: 1 }}>
                    RM {fmt(hasil.zakatSetahun)}
                  </div>
                </div>
              </>
            )}
            {jenis !== 'pendapatan' && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 2 }}>Jumlah zakat</div>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 44, color: 'var(--c-brass)', lineHeight: 1 }}>
                  RM {fmt(hasil.zakatSetahun)}
                </div>
              </div>
            )}
          </div>

          {/* Breakdown */}
          <div style={{ padding: '12px 14px', background: 'rgba(0,0,0,0.04)', borderRadius: 8, marginBottom: 16 }}>
            <div style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--c-muted)' }}>Had nisab</span>
              <span style={{ fontWeight: 600, color: 'var(--c-ink)' }}>RM {fmt(hasil.nisab)}</span>
            </div>
            <div style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--c-muted)' }}>Kadar zakat</span>
              <span style={{ fontWeight: 600, color: 'var(--c-ink)' }}>2.5%</span>
            </div>
          </div>
        </>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 8 }}>
            Harta / pendapatan anda belum mencapai had nisab:
          </div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 32, color: 'var(--c-teal)' }}>
            RM {fmt(hasil.nisab)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>
            Namun anda digalakkan bersedekah dan membantu sesama.
          </div>
        </div>
      )}

      <p style={{ fontSize: 12, color: 'var(--c-muted)', lineHeight: 1.5, marginBottom: isWajib ? 20 : 0 }}>
        ⚠️ {hasil.nota}
      </p>

      {isWajib && (
        <Link href="/sumbangan" style={{
          display: 'block', textAlign: 'center',
          padding: '13px', borderRadius: 10,
          background: 'var(--c-teal)', color: 'var(--c-cream)',
          fontWeight: 600, fontSize: 14, textDecoration: 'none',
          letterSpacing: '0.03em',
        }}>
          Tunaikan Zakat di Masjid Al-Itisam →
        </Link>
      )}
    </div>
  )
}

interface LivePrice {
  goldPerGram: number
  silverPerGram: number
  lastUpdate: string
  stale: boolean
}

export default function ZakatPage() {
  const [jenis, setJenis] = useState<ZakatJenis>('pendapatan')
  const [hargaEmas, setHargaEmas] = useState(String(DEFAULT_HARGA_EMAS))
  const [hargaPerak, setHargaPerak] = useState(String(DEFAULT_HARGA_PERAK))
  const [livePrice, setLivePrice] = useState<LivePrice | null>(null)
  const [priceLoading, setPriceLoading] = useState(true)
  const [priceError, setPriceError] = useState(false)

  useEffect(() => {
    fetch('/api/gold-price')
      .then(r => r.json())
      .then(data => {
        const goldPerGram    = data.prices.spotSellRmPerKg / 1000
        const silverPerGram  = data.prices.silverSellRmPerKg  // API stores silver as RM/g
        const rounded = (n: number) => Math.round(n * 100) / 100
        setLivePrice({ goldPerGram: rounded(goldPerGram), silverPerGram: rounded(silverPerGram), lastUpdate: data.lastUpdate, stale: !!data.isStale })
        setHargaEmas(String(rounded(goldPerGram)))
        setHargaPerak(String(rounded(silverPerGram)))
        setPriceLoading(false)
      })
      .catch(() => {
        setPriceError(true)
        setPriceLoading(false)
      })
  }, [])

  // Form fields
  const [pendapatanBulanan, setPendapatanBulanan] = useState('')
  const [simpanan, setSimpanan] = useState('')
  const [beratEmas, setBeratEmas] = useState('')
  const [beratPerak, setBeratPerak] = useState('')
  const [kwsp, setKwsp] = useState('')
  const [aset, setAset] = useState('')
  const [liabiliti, setLiabiliti] = useState('')

  const hargaEmasNum  = parseFloat(hargaEmas)  || DEFAULT_HARGA_EMAS
  const hargaPerakNum = parseFloat(hargaPerak) || DEFAULT_HARGA_PERAK

  const hasil: HasilZakat | null = useCallback(() => {
    switch (jenis) {
      case 'pendapatan':
        return pendapatanBulanan ? hitungZakatPendapatan(parseFloat(pendapatanBulanan), hargaEmasNum) : null
      case 'simpanan':
        return simpanan ? hitungZakatSimpanan(parseFloat(simpanan), hargaEmasNum) : null
      case 'emas':
        return beratEmas ? hitungZakatEmas(parseFloat(beratEmas), hargaEmasNum) : null
      case 'perak':
        return beratPerak ? hitungZakatPerak(parseFloat(beratPerak), hargaPerakNum) : null
      case 'kwsp':
        return kwsp ? hitungZakatKWSP(parseFloat(kwsp), hargaEmasNum) : null
      case 'perniagaan':
        return (aset || liabiliti) ? hitungZakatPerniagaan(parseFloat(aset) || 0, parseFloat(liabiliti) || 0, hargaEmasNum) : null
    }
  }, [jenis, pendapatanBulanan, simpanan, beratEmas, beratPerak, kwsp, aset, liabiliti, hargaEmasNum, hargaPerakNum])()

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── PAGE HEADER ── */}
      <section style={{
        background: 'var(--c-teal)',
        color: 'var(--c-cream)',
        padding: 'clamp(100px, 14vw, 160px) clamp(20px, 6vw, 80px) clamp(60px, 8vw, 100px)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -80, right: -80, opacity: 0.15 }}>
          <HeroGeo size={480} color="rgba(184,148,85,0.6)" stroke={1} />
        </div>
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>
            Kalkulator Zakat
          </div>
          <h1 className="fade-up" style={{ fontSize: 'clamp(36px, 5vw, 68px)', lineHeight: 1.05, marginTop: 18, animationDelay: '0.2s' }}>
            Kira zakat anda,<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>tunaikan tanggungjawab.</span>
          </h1>
          <p className="fade-up" style={{ marginTop: 20, fontSize: 16, opacity: 0.75, maxWidth: 520, lineHeight: 1.7, animationDelay: '0.35s' }}>
            Pengiraan berdasarkan kadar JAKIM (2.5%) dan nisab semasa. Semak dengan Lembaga Zakat negeri anda untuk pengesahan rasmi.
          </p>
        </div>
      </section>

      <GeoDivider />

      {/* ── MAIN CONTENT ── */}
      <section style={{ padding: 'clamp(40px, 6vw, 80px) clamp(20px, 6vw, 80px)', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'clamp(280px, 38%, 400px) 1fr', gap: 48, alignItems: 'start' }}>

          {/* ── LEFT: TYPE SELECTOR + FORM ── */}
          <div>
            {/* Jenis zakat tabs */}
            <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 24, color: 'var(--c-ink)', marginBottom: 16 }}>
              Pilih jenis zakat
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 36 }}>
              {JENIS.map(j => (
                <button
                  key={j.id}
                  onClick={() => setJenis(j.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                    border: jenis === j.id ? '2px solid var(--c-brass)' : '1.5px solid var(--c-line)',
                    background: jenis === j.id ? 'rgba(184,148,85,0.08)' : '#fff',
                    textAlign: 'left', transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: 22, flexShrink: 0 }}>{j.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: jenis === j.id ? 700 : 600, color: jenis === j.id ? 'var(--c-brass)' : 'var(--c-ink)' }}>
                      Zakat {j.label}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--c-muted)', marginTop: 1 }}>{j.sub}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Live price status badge */}
            <div style={{
              padding: '10px 14px', borderRadius: 10, marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 10,
              background: priceLoading ? 'var(--c-sand)'
                : priceError ? 'rgba(220,38,38,0.06)'
                : livePrice?.stale ? 'rgba(184,148,85,0.08)'
                : 'rgba(31,58,61,0.06)',
              border: priceLoading ? '1px solid var(--c-line)'
                : priceError ? '1px solid rgba(220,38,38,0.2)'
                : livePrice?.stale ? '1px solid rgba(184,148,85,0.25)'
                : '1px solid rgba(31,58,61,0.15)',
            }}>
              {priceLoading ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--c-muted)" strokeWidth="2.5" style={{ animation: 'slow-rotate 1s linear infinite', flexShrink: 0 }}>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                  <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>Mendapatkan harga emas terkini…</span>
                </>
              ) : priceError ? (
                <>
                  <span style={{ fontSize: 13, flexShrink: 0 }}>⚠️</span>
                  <span style={{ fontSize: 12, color: '#dc2626' }}>Gagal mendapatkan harga langsung. Menggunakan harga anggaran.</span>
                </>
              ) : (
                <>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: livePrice?.stale ? 'var(--c-brass)' : '#16a34a', flexShrink: 0, display: 'inline-block' }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-ink)' }}>
                      Harga langsung · Emas RM {livePrice?.goldPerGram.toFixed(2)}/g · Perak RM {livePrice?.silverPerGram.toFixed(2)}/g
                    </span>
                    {livePrice?.lastUpdate && (
                      <div style={{ fontSize: 10, color: 'var(--c-muted)', marginTop: 1 }}>
                        Dikemas kini: {new Date(livePrice.lastUpdate).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                        {livePrice.stale && ' · Data mungkin lama'}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Advanced: manual price override */}
            <details style={{ borderRadius: 10, border: '1px solid var(--c-line)', overflow: 'hidden' }}>
              <summary style={{
                padding: '12px 16px', cursor: 'pointer', fontSize: 13,
                fontWeight: 600, color: 'var(--c-muted)', background: 'var(--c-sand)',
                listStyle: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span>⚙️ Ubah harga secara manual</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
              </summary>
              <div style={{ padding: '16px 16px 8px', background: '#fff' }}>
                <InputField
                  label={`Harga emas (Nisab = ${NISAB_EMAS_GRAM}g)`}
                  value={hargaEmas}
                  onChange={setHargaEmas}
                  prefix="RM"
                  suffix="/ gram"
                  hint="Diisi secara automatik dari hargaemas.my. Ubah jika perlu."
                />
                <InputField
                  label={`Harga perak (Nisab = ${NISAB_PERAK_GRAM}g)`}
                  value={hargaPerak}
                  onChange={setHargaPerak}
                  prefix="RM"
                  suffix="/ gram"
                  hint="Diperlukan untuk pengiraan zakat perak sahaja."
                />
              </div>
            </details>
          </div>

          {/* ── RIGHT: FORM + RESULT ── */}
          <div>
            <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 24, color: 'var(--c-ink)', marginBottom: 24 }}>
              {JENIS.find(j => j.id === jenis)?.icon} Zakat {JENIS.find(j => j.id === jenis)?.label}
            </h2>

            {/* Dynamic form per jenis */}
            {jenis === 'pendapatan' && (
              <InputField
                label="Pendapatan kasar bulanan"
                value={pendapatanBulanan}
                onChange={setPendapatanBulanan}
                hint="Masukkan jumlah gaji/upah kasar sebelum potongan."
              />
            )}

            {jenis === 'simpanan' && (
              <InputField
                label="Jumlah simpanan (telah mencapai haul)"
                value={simpanan}
                onChange={setSimpanan}
                hint="Wang simpanan yang telah dimiliki selama sekurang-kurangnya 1 tahun Hijri."
              />
            )}

            {jenis === 'emas' && (
              <InputField
                label="Berat emas yang dimiliki"
                value={beratEmas}
                onChange={setBeratEmas}
                prefix=""
                suffix="gram"
                hint={`Nisab emas = ${NISAB_EMAS_GRAM}g. Termasuk barang kemas yang tidak dipakai.`}
              />
            )}

            {jenis === 'perak' && (
              <InputField
                label="Berat perak yang dimiliki"
                value={beratPerak}
                onChange={setBeratPerak}
                prefix=""
                suffix="gram"
                hint={`Nisab perak = ${NISAB_PERAK_GRAM}g.`}
              />
            )}

            {jenis === 'kwsp' && (
              <InputField
                label="Jumlah pengeluaran KWSP"
                value={kwsp}
                onChange={setKwsp}
                hint="Masukkan jumlah wang KWSP yang dikeluarkan. Kiraan hanya untuk bahagian caruman pekerja."
              />
            )}

            {jenis === 'perniagaan' && (
              <>
                <InputField
                  label="Aset semasa perniagaan"
                  value={aset}
                  onChange={setAset}
                  hint="Stok, tunai, penghutang, dan aset yang boleh ditukar kepada wang."
                />
                <InputField
                  label="Liabiliti semasa perniagaan"
                  value={liabiliti}
                  onChange={setLiabiliti}
                  hint="Hutang jangka pendek, bayaran tertunggak kepada pembekal."
                />
              </>
            )}

            {/* Result */}
            {hasil ? (
              <ResultCard hasil={hasil} jenis={jenis} />
            ) : (
              <div style={{
                borderRadius: 16, border: '1.5px dashed var(--c-line)',
                padding: '40px 28px', textAlign: 'center', color: 'var(--c-muted)',
              }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🧮</div>
                <p style={{ fontSize: 14 }}>Masukkan nilai di atas untuk melihat pengiraan zakat anda.</p>
              </div>
            )}

            {/* Disclaimer */}
            <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--c-sand)', borderRadius: 10, border: '1px solid var(--c-line)' }}>
              <p style={{ fontSize: 11, color: 'var(--c-muted)', lineHeight: 1.6, margin: 0 }}>
                <strong>Nota penting:</strong> Pengiraan ini adalah anggaran sahaja. Harga emas/perak yang digunakan mungkin berbeza dengan kadar semasa. Sila rujuk{' '}
                <strong>Lembaga Zakat negeri anda</strong> untuk pengiraan yang tepat dan pengeluaran resit rasmi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── INFO SECTION ── */}
      <section style={{ background: 'var(--c-sand)', padding: 'clamp(48px, 6vw, 80px) clamp(20px, 6vw, 80px)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="eyebrow" style={{ color: 'var(--c-brass)', marginBottom: 12 }}>Asas Zakat</div>
          <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 4vw, 44px)', color: 'var(--c-ink)', marginBottom: 40 }}>
            Syarat wajib zakat
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {[
              { title: 'Islam', desc: 'Hanya diwajibkan ke atas orang Islam.' },
              { title: 'Merdeka', desc: 'Bebas dan bukan hamba.' },
              { title: 'Milik sempurna', desc: 'Harta dimiliki sepenuhnya, bukan pinjaman.' },
              { title: 'Mencapai nisab', desc: 'Jumlah harta melebihi had minimum yang ditetapkan.' },
              { title: 'Cukup haul', desc: 'Harta telah dimiliki selama 1 tahun Hijri.' },
            ].map(s => (
              <div key={s.title} style={{
                padding: '20px', borderRadius: 12,
                background: '#fff', border: '1px solid var(--c-line)',
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-teal)', marginBottom: 6 }}>{s.title}</div>
                <div style={{ fontSize: 13, color: 'var(--c-muted)', lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom spacing for mobile nav */}
      <div style={{ height: 80 }} className="mobile-nav-spacer" />
    </div>
  )
}
