'use client'
import { useState, useEffect, useMemo } from 'react'
import { Timestamp } from 'firebase/firestore'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { getDisahkanTempahan, addTempahan, getActiveVendors } from '@/lib/firebase/firestore'
import type {
  SewaanTempahan, SewaanFasilitiId, SewaanTempoh,
  PakejJenis, JenisAcara, VendorKatering,
} from '@/types'

// ── Static data ───────────────────────────────────────────────

const FASILITI = [
  { id: 'dewan-itisam' as SewaanFasilitiId, nama: "Dewan I'tisam (Aras 1)", ikon: '🏛️', kapasiti: '120 orang', kemudahan: ['Berhawa dingin'], harga5: 300, harga10: 500 },
  { id: 'bilik-mesyuarat' as SewaanFasilitiId, nama: 'Bilik Mesyuarat', ikon: '💼', kapasiti: null, kemudahan: ['Smartboard', 'Mikrofon'], harga5: 250, harga10: 400 },
  { id: 'bilik-kelas' as SewaanFasilitiId, nama: 'Bilik Kelas', ikon: '📚', kapasiti: '30 orang', kemudahan: ['Sesuai untuk kelas / tuisyen'], harga5: 100, harga10: 150 },
  { id: 'dewan-solat' as SewaanFasilitiId, nama: 'Dewan Solat Aras 1', ikon: '🕌', kapasiti: '300 orang', kemudahan: ['Screen LED', 'Mikrofon'], harga5: 300, harga10: 500 },
]

const WAKTU_MULA = [
  '8:00 PG', '9:00 PG', '10:00 PG', '11:00 PG', '12:00 TG',
  '1:00 PTG', '2:00 PTG', '3:00 PTG', '4:00 PTG',
  '5:00 PTG', '6:00 PTG', '7:00 MLM', '8:00 MLM',
]

const JENIS_ACARA: { id: JenisAcara; label: string; ikon: string }[] = [
  { id: 'kenduri', label: 'Kenduri', ikon: '🍽️' },
  { id: 'nikah', label: 'Nikah & Resepsi', ikon: '💍' },
  { id: 'aqiqah', label: 'Aqiqah', ikon: '🐑' },
  { id: 'majlis-rasmi', label: 'Majlis Rasmi', ikon: '📋' },
  { id: 'lain-lain', label: 'Lain-lain', ikon: '✨' },
]

const ADDONS = [
  { id: 'pelamin', label: 'Pelamin Asas', harga: 500, ikon: '🌸', deskripsi: 'Pelamin Islamic minimalist' },
  { id: 'pa-system', label: 'Sistem PA / Bunyi', harga: 150, ikon: '🎤', deskripsi: 'Mikrofon, speaker, amplifier' },
  { id: 'khemah', label: 'Khemah Luar (1 unit)', harga: 200, ikon: '⛺', deskripsi: 'Untuk overflow tetamu luar' },
]

// ── Helpers ───────────────────────────────────────────────────

function dateKey(ts: Timestamp) {
  return ts.toDate().toISOString().slice(0, 10)
}

function fmtRM(amount: number) {
  return `RM ${amount.toLocaleString('ms-MY')}`
}

// ── Component ─────────────────────────────────────────────────

export default function SewaanPage() {
  // Data from Firestore
  const [confirmed, setConfirmed] = useState<SewaanTempahan[]>([])
  const [vendors, setVendors] = useState<VendorKatering[]>([])
  const [loadingData, setLoadingData] = useState(true)

  // Wizard state
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Step 1 — Butiran Acara
  const [jenisAcara, setJenisAcara] = useState<JenisAcara | ''>('')
  const [fasiliti, setFasiliti] = useState<SewaanFasilitiId | ''>('')
  const [tarikh, setTarikh] = useState('')
  const [tempoh, setTempoh] = useState<SewaanTempoh | ''>('')
  const [waktuMula, setWaktuMula] = useState('')
  const [bilPax, setBilPax] = useState<number | ''>('')

  // Step 2 — Pilih Pakej
  const [pakej, setPakej] = useState<PakejJenis | ''>('')

  // Step 3 — Katering & Add-ons
  const [vendorId, setVendorId] = useState('')
  const [menuId, setMenuId] = useState('')
  const [addons, setAddons] = useState<string[]>([])

  // Step 4 — Maklumat Pemohon
  const [namaPemohon, setNamaPemohon] = useState('')
  const [telefon, setTelefon] = useState('')
  const [email, setEmail] = useState('')
  const [tujuan, setTujuan] = useState('')

  useEffect(() => {
    Promise.all([
      getDisahkanTempahan().catch(() => []),
      getActiveVendors().catch(() => []),
    ]).then(([conf, vend]) => {
      setConfirmed(conf)
      setVendors(vend)
    }).finally(() => setLoadingData(false))
  }, [])

  // ── Derived values ───────────────────────────────────────────

  const selectedFasiliti = FASILITI.find(f => f.id === fasiliti)
  const hargaDewan = selectedFasiliti
    ? (tempoh === '5jam' ? selectedFasiliti.harga5 : selectedFasiliti.harga10)
    : 0

  const selectedVendor = vendors.find(v => v.id === vendorId)
  const selectedMenu = selectedVendor?.menu.find(m => m.id === menuId)
  const hargaKatering = pakej !== 'diy' && selectedMenu && bilPax
    ? selectedMenu.hargaPerPax * Number(bilPax)
    : 0
  const komisyonMasjid = selectedVendor && hargaKatering
    ? Math.round(hargaKatering * selectedVendor.komisyon / 100)
    : 0

  const selectedAddonItems = ADDONS.filter(a => addons.includes(a.id))
  const hargaAddons = selectedAddonItems.reduce((s, a) => s + a.harga, 0)

  const jumlahTotal = hargaDewan + hargaKatering + hargaAddons
  const deposit = Math.ceil(jumlahTotal * 0.3 / 10) * 10

  // Availability check
  const conflicts = confirmed.filter(t =>
    t.fasiliti === fasiliti && dateKey(t.tarikh) === tarikh
  )
  const available = fasiliti && tarikh && conflicts.length === 0

  // ── Step navigation ──────────────────────────────────────────

  function goNext() {
    setError('')
    if (step === 1) {
      if (!jenisAcara || !fasiliti || !tarikh || !tempoh || !waktuMula || !bilPax) {
        setError('Sila lengkapkan semua butiran acara.')
        return
      }
      setStep(2)
    } else if (step === 2) {
      if (!pakej) { setError('Sila pilih pakej.'); return }
      setStep(pakej === 'diy' ? 4 : 3)
    } else if (step === 3) {
      if (pakej !== 'diy' && (!vendorId || !menuId)) {
        setError('Sila pilih vendor dan menu katering.')
        return
      }
      setStep(4)
    }
  }

  function goBack() {
    setError('')
    if (step === 4 && pakej === 'diy') setStep(2)
    else setStep(s => s - 1)
  }

  // ── Submit ───────────────────────────────────────────────────

  async function handleSubmit() {
    if (!namaPemohon.trim() || !telefon.trim() || !tujuan.trim()) {
      setError('Sila lengkapkan nama, telefon dan perihal majlis.')
      return
    }
    if (!fasiliti || !tarikh || !tempoh || !waktuMula || !jenisAcara || !pakej || !bilPax) return

    setSubmitting(true)
    setError('')
    try {
      const kateingData = pakej !== 'diy' && selectedVendor && selectedMenu && bilPax
        ? {
            vendorId: selectedVendor.id,
            vendorNama: selectedVendor.nama,
            menuId: selectedMenu.id,
            menuNama: selectedMenu.nama,
            hargaPerPax: selectedMenu.hargaPerPax,
            bilPax: Number(bilPax),
            jumlahKatering: hargaKatering,
            komisyonMasjid,
          }
        : undefined

      await addTempahan({
        fasiliti,
        tarikh: Timestamp.fromDate(new Date(tarikh)),
        tempoh,
        waktuMula,
        namaPemohon: namaPemohon.trim(),
        telefon: telefon.trim(),
        email: email.trim() || undefined,
        tujuan: tujuan.trim(),
        status: 'pending',
        createdAt: Timestamp.now(),
        // Enhanced fields
        pakej,
        jenisAcara,
        bilPax: Number(bilPax),
        katering: kateingData,
        addons: addons.length ? addons : undefined,
        hargaDewan,
        jumlahTotal,
        deposit,
        statusBayaran: 'belum',
      })
      setSubmitted(true)
    } catch {
      setError('Ralat berlaku. Sila cuba lagi atau hubungi pejabat.')
    } finally {
      setSubmitting(false)
    }
  }

  function toggleAddon(id: string) {
    setAddons(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id])
  }

  const today = new Date().toISOString().slice(0, 10)

  // ── Visual step for indicator ─────────────────────────────────
  const STEPS = pakej === 'diy'
    ? [{ n: 1, label: 'Acara' }, { n: 2, label: 'Pakej' }, { n: 4, label: 'Hantar' }]
    : [{ n: 1, label: 'Acara' }, { n: 2, label: 'Pakej' }, { n: 3, label: 'Katering' }, { n: 4, label: 'Hantar' }]

  const visualStep = pakej === 'diy'
    ? (step === 4 ? 3 : step)
    : step

  // ── Render ───────────────────────────────────────────────────

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HERO ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
        </div>
        <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Sewaan Dewan & Katering</div>
        <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
          Majlis anda,<br />
          <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>kami uruskan.</span>
        </h1>
        <p className="fade-up" style={{ marginTop: 24, fontSize: 15, opacity: 0.8, maxWidth: 520, lineHeight: 1.7, animationDelay: '0.3s' }}>
          Tempah dewan, pilih vendor katering berlesen, dan lengkapkan pakej majlis anda — semuanya dalam satu platform.
        </p>
        <div className="fade-up" style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap', animationDelay: '0.4s' }}>
          {[{ icon: '🏛️', text: '4 Ruang Tersedia' }, { icon: '🍽️', text: 'Vendor Halal Disahkan' }, { icon: '✅', text: 'Harga Telus' }].map(b => (
            <div key={b.text} style={{ padding: '8px 16px', background: 'rgba(245,239,227,0.08)', border: '1px solid rgba(245,239,227,0.15)', borderRadius: 999, fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
              <span>{b.icon}</span><span>{b.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── FASILITI & HARGA ── */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 32px 0' }}>
        <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 12 }}>Fasiliti & Harga</div>
        <GeoDivider width={60} color="var(--c-teal)" opacity={0.35} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20, marginTop: 36 }}>
          {FASILITI.map(f => (
            <div key={f.id} style={{ border: '1px solid var(--c-line)', borderRadius: 4, padding: '24px 20px', background: '#fff' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{f.ikon}</div>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 17, fontWeight: 500, color: 'var(--c-teal-dk)', lineHeight: 1.3, marginBottom: 8 }}>{f.nama}</div>
              {f.kapasiti && <div style={{ fontSize: 12, color: 'var(--c-ink-2)', marginBottom: 4 }}>👥 {f.kapasiti}</div>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 14 }}>
                {f.kemudahan.map(k => <div key={k} style={{ fontSize: 12, color: 'var(--c-ink-2)' }}>✓ {k}</div>)}
              </div>
              <div style={{ borderTop: '1px solid var(--c-line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--c-ink-2)' }}>5 Jam</span>
                  <span style={{ fontWeight: 700, color: 'var(--c-teal)' }}>RM{f.harga5}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--c-ink-2)' }}>10 Jam</span>
                  <span style={{ fontWeight: 700, color: 'var(--c-teal)' }}>RM{f.harga10}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── VENDOR KATERING ── */}
      {!loadingData && vendors.length > 0 && (
        <section style={{ maxWidth: 1080, margin: '0 auto', padding: '64px 32px 0' }}>
          <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 12 }}>Vendor Katering Kami</div>
          <GeoDivider width={60} color="var(--c-teal)" opacity={0.35} />
          <p style={{ marginTop: 16, fontSize: 14, color: 'var(--c-ink-2)', lineHeight: 1.6 }}>
            Semua vendor katering telah disaring dan disahkan oleh pihak masjid. Halal JAKIM dijamin.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginTop: 28 }}>
            {vendors.map(v => (
              <div key={v.id} style={{ border: '1px solid var(--c-line)', borderRadius: 6, padding: '24px 20px', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 500, color: 'var(--c-teal-dk)' }}>{v.nama}</div>
                  {v.halalCert && (
                    <span style={{ padding: '2px 8px', background: '#dcfce7', color: '#15803d', borderRadius: 999, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>✓ HALAL</span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: 'var(--c-ink-2)', lineHeight: 1.6, marginBottom: 12 }}>{v.deskripsi}</p>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>👥 {v.minPax}–{v.maxPax} pax</div>
                {v.menu.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--c-line)', paddingTop: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 8 }}>MENU</div>
                    {v.menu.slice(0, 3).map(m => (
                      <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                        <span style={{ color: '#374151' }}>{m.nama}</span>
                        <span style={{ fontWeight: 600, color: 'var(--c-teal)' }}>RM{m.hargaPerPax}/pax</span>
                      </div>
                    ))}
                    {v.menu.length > 3 && (
                      <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>+{v.menu.length - 3} menu lain</div>
                    )}
                  </div>
                )}
                <a href={`https://wa.me/60${v.whatsapp || v.telefon}`} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 16, padding: '7px 14px', background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', borderRadius: 4, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                  💬 WhatsApp Vendor
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── VENDOR CTA ── */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '48px 32px 0' }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap',
          background: 'var(--c-teal-dk)', borderRadius: 8, padding: '32px 40px',
        }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-brass-lt)', letterSpacing: '0.12em', marginBottom: 8 }}>
              UNTUK PERNIAGAAN KATERING
            </div>
            <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 500, color: 'var(--c-cream)', margin: '0 0 8px' }}>
              Anda vendor katering?
            </h3>
            <p style={{ fontSize: 13, color: 'rgba(245,239,227,0.7)', margin: 0, lineHeight: 1.6, maxWidth: 420 }}>
              Sertai senarai vendor katering masjid dan dapatkan tempahan terus dari pelanggan yang menempah dewan. Pendaftaran percuma, perlu kelulusan pihak masjid.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}>
            <a href="/vendor/daftar"
              style={{ padding: '11px 24px', background: 'var(--c-brass)', color: 'var(--c-cream)', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap' }}>
              🍽️ Daftar Sebagai Vendor
            </a>
            <a href="/vendor/login"
              style={{ padding: '11px 24px', background: 'rgba(245,239,227,0.1)', color: 'rgba(245,239,227,0.8)', border: '1px solid rgba(245,239,227,0.2)', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap' }}>
              Log Masuk →
            </a>
          </div>
        </div>
      </section>

      {/* ── WIZARD ── */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '64px 32px 80px' }}>
        <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 12 }}>Borang Tempahan</div>
        <GeoDivider width={60} color="var(--c-teal)" opacity={0.35} />

        {submitted ? (
          <SuccessScreen
            namaPemohon={namaPemohon}
            deposit={deposit}
            jumlahTotal={jumlahTotal}
            tarikh={tarikh}
            onReset={() => {
              setSubmitted(false)
              setStep(1)
              setJenisAcara(''); setFasiliti(''); setTarikh(''); setTempoh(''); setWaktuMula(''); setBilPax('')
              setPakej(''); setVendorId(''); setMenuId(''); setAddons([])
              setNamaPemohon(''); setTelefon(''); setEmail(''); setTujuan('')
            }}
          />
        ) : (
          <div style={{ marginTop: 36 }}>
            {/* Step Indicator */}
            <StepIndicator steps={STEPS} visualStep={visualStep} />

            {/* ── STEP 1: Butiran Acara ── */}
            {step === 1 && (
              <WizardCard title="Butiran Acara" subtitle="Ceritakan tentang majlis anda">
                {/* Jenis Acara */}
                <div>
                  <FieldLabel>Jenis Acara *</FieldLabel>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                    {JENIS_ACARA.map(j => (
                      <button key={j.id} type="button" onClick={() => setJenisAcara(j.id)}
                        style={{
                          padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 500, cursor: 'pointer', border: '1.5px solid',
                          borderColor: jenisAcara === j.id ? 'var(--c-teal)' : 'var(--c-line)',
                          background: jenisAcara === j.id ? 'var(--c-teal)' : '#fff',
                          color: jenisAcara === j.id ? 'var(--c-cream)' : '#374151',
                          display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                        {j.ikon} {j.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fasiliti + Tarikh */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div>
                    <FieldLabel>Fasiliti *</FieldLabel>
                    <select value={fasiliti} onChange={e => { setFasiliti(e.target.value as SewaanFasilitiId); setTempoh('') }} style={inp}>
                      <option value="">-- Pilih Fasiliti --</option>
                      {FASILITI.map(f => <option key={f.id} value={f.id}>{f.ikon} {f.nama}</option>)}
                    </select>
                  </div>
                  <div>
                    <FieldLabel>Tarikh Majlis *</FieldLabel>
                    <input type="date" min={today} value={tarikh} onChange={e => setTarikh(e.target.value)} style={inp} />
                  </div>
                </div>

                {/* Availability badge */}
                {fasiliti && tarikh && (
                  <div style={{
                    padding: '10px 14px', borderRadius: 4, fontSize: 13, fontWeight: 500,
                    background: conflicts.length ? '#fff7ed' : '#f0fdf4',
                    border: `1px solid ${conflicts.length ? '#fed7aa' : '#86efac'}`,
                    color: conflicts.length ? '#92400e' : '#15803d',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    {conflicts.length ? `⚠️ Terdapat ${conflicts.length} tempahan lain. Sila semak ketersediaan.` : '✅ Fasiliti tersedia pada tarikh ini.'}
                  </div>
                )}

                {/* Tempoh + Waktu */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div>
                    <FieldLabel>Tempoh *</FieldLabel>
                    <select value={tempoh} onChange={e => setTempoh(e.target.value as SewaanTempoh)} style={inp}>
                      <option value="">-- Pilih Tempoh --</option>
                      {selectedFasiliti
                        ? [
                          <option key="5jam" value="5jam">5 Jam — RM{selectedFasiliti.harga5}</option>,
                          <option key="10jam" value="10jam">10 Jam — RM{selectedFasiliti.harga10}</option>,
                        ]
                        : [
                          <option key="5jam" value="5jam">5 Jam</option>,
                          <option key="10jam" value="10jam">10 Jam</option>,
                        ]
                      }
                    </select>
                  </div>
                  <div>
                    <FieldLabel>Waktu Mula *</FieldLabel>
                    <select value={waktuMula} onChange={e => setWaktuMula(e.target.value)} style={inp}>
                      <option value="">-- Pilih Waktu --</option>
                      {WAKTU_MULA.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                </div>

                {/* Bil pax */}
                <div style={{ maxWidth: 240 }}>
                  <FieldLabel>Anggaran Bil Jemputan *</FieldLabel>
                  <input type="number" min={1} max={2000} value={bilPax}
                    onChange={e => setBilPax(e.target.value === '' ? '' : Number(e.target.value))}
                    style={inp} placeholder="cth: 300" />
                </div>
              </WizardCard>
            )}

            {/* ── STEP 2: Pilih Pakej ── */}
            {step === 2 && (
              <WizardCard title="Pilih Pakej" subtitle="Kami sediakan pelbagai pakej mengikut keperluan">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
                  {([
                    {
                      id: 'diy' as PakejJenis,
                      ikon: '🏛️',
                      nama: 'Dewan Sahaja (DIY)',
                      deskripsi: 'Sewa dewan, bawa vendor katering sendiri. Fleksibel sepenuhnya.',
                      termasuk: ['Sewaan dewan', 'Kerusi & meja asas'],
                      hargaMula: hargaDewan,
                    },
                    {
                      id: 'katering' as PakejJenis,
                      ikon: '🍽️',
                      nama: 'Dewan + Katering',
                      deskripsi: 'Dewan + pilih vendor katering berlesen masjid. Jimat masa & tenaga.',
                      termasuk: ['Sewaan dewan', 'Vendor katering berlesen', 'Kerusi & meja'],
                      hargaMula: hargaDewan,
                    },
                    {
                      id: 'lengkap' as PakejJenis,
                      ikon: '✨',
                      nama: 'Pakej Lengkap',
                      deskripsi: 'Dewan + Katering + pilih add-ons (pelamin, PA, khemah). One-stop.',
                      termasuk: ['Sewaan dewan', 'Vendor katering berlesen', 'Add-ons pilihan'],
                      hargaMula: hargaDewan,
                    },
                  ]).map(p => (
                    <button key={p.id} type="button" onClick={() => { setPakej(p.id); setVendorId(''); setMenuId(''); setAddons([]) }}
                      style={{
                        padding: '24px 20px', borderRadius: 6, textAlign: 'left', cursor: 'pointer',
                        border: `2px solid ${pakej === p.id ? 'var(--c-teal)' : 'var(--c-line)'}`,
                        background: pakej === p.id ? 'rgba(31,58,61,0.04)' : '#fff',
                        position: 'relative', transition: 'all 0.15s',
                      }}>
                      {pakej === p.id && (
                        <div style={{ position: 'absolute', top: 12, right: 12, width: 22, height: 22, background: 'var(--c-teal)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12 }}>✓</div>
                      )}
                      <div style={{ fontSize: 32, marginBottom: 12 }}>{p.ikon}</div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 600, color: 'var(--c-teal-dk)', marginBottom: 8 }}>{p.nama}</div>
                      <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, marginBottom: 14 }}>{p.deskripsi}</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {p.termasuk.map(t => (
                          <div key={t} style={{ fontSize: 12, color: '#374151', display: 'flex', gap: 6, alignItems: 'center' }}>
                            <span style={{ color: 'var(--c-teal)' }}>✓</span> {t}
                          </div>
                        ))}
                      </div>
                      {p.hargaMula > 0 && (
                        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--c-line)', fontSize: 13 }}>
                          <span style={{ color: '#6b7280' }}>Dewan dari </span>
                          <span style={{ fontWeight: 700, color: 'var(--c-teal)', fontSize: 16 }}>{fmtRM(p.hargaMula)}</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </WizardCard>
            )}

            {/* ── STEP 3: Katering & Add-ons ── */}
            {step === 3 && pakej !== 'diy' && (
              <WizardCard title="Katering & Add-ons" subtitle="Pilih vendor dan konfigurasi hidangan">
                {loadingData ? (
                  <div style={{ padding: 40, textAlign: 'center', color: 'var(--c-muted)' }}>Memuatkan vendor…</div>
                ) : vendors.length === 0 ? (
                  <div style={{ padding: 32, textAlign: 'center', background: '#f9fafb', borderRadius: 6, border: '1px solid var(--c-line)' }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🍽️</div>
                    <p style={{ fontSize: 14, color: '#6b7280' }}>Tiada vendor katering tersedia buat masa ini.<br />Sila hubungi pejabat masjid.</p>
                  </div>
                ) : (
                  <>
                    {/* Vendor grid */}
                    <div>
                      <FieldLabel>Pilih Vendor Katering *</FieldLabel>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14, marginTop: 12 }}>
                        {vendors.map(v => (
                          <button key={v.id} type="button"
                            onClick={() => { setVendorId(v.id); setMenuId('') }}
                            style={{
                              padding: '16px', borderRadius: 6, textAlign: 'left', cursor: 'pointer',
                              border: `2px solid ${vendorId === v.id ? 'var(--c-teal)' : 'var(--c-line)'}`,
                              background: vendorId === v.id ? 'rgba(31,58,61,0.04)' : '#fff',
                              transition: 'all 0.15s',
                            }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                              <div style={{ fontFamily: 'var(--f-display)', fontSize: 16, fontWeight: 600, color: 'var(--c-teal-dk)' }}>{v.nama}</div>
                              {v.halalCert && <span style={{ padding: '2px 7px', background: '#dcfce7', color: '#15803d', borderRadius: 999, fontSize: 10, fontWeight: 700 }}>✓ HALAL</span>}
                            </div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>👥 {v.minPax}–{v.maxPax} pax</div>
                            {v.menu.length > 0 && (
                              <div style={{ marginTop: 8, fontSize: 12, color: '#374151' }}>{v.menu.length} menu tersedia</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Menu selection */}
                    {selectedVendor && (
                      <div>
                        <FieldLabel>Pilih Menu *</FieldLabel>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                          {selectedVendor.menu.map(m => (
                            <label key={m.id} style={{
                              display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                              borderRadius: 6, border: `2px solid ${menuId === m.id ? 'var(--c-teal)' : 'var(--c-line)'}`,
                              background: menuId === m.id ? 'rgba(31,58,61,0.04)' : '#fff',
                              cursor: 'pointer', transition: 'all 0.15s',
                            }}>
                              <input type="radio" name="menu" value={m.id} checked={menuId === m.id}
                                onChange={() => setMenuId(m.id)} style={{ accentColor: 'var(--c-teal)' }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{m.nama}</div>
                                {m.deskripsi && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{m.deskripsi}</div>}
                              </div>
                              <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--c-teal)' }}>RM{m.hargaPerPax}</div>
                                <div style={{ fontSize: 11, color: '#9ca3af' }}>/ pax</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pax + price preview */}
                    {selectedMenu && bilPax && (
                      <div style={{ padding: '16px 20px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 6 }}>
                        <div style={{ fontSize: 13, color: '#15803d', fontWeight: 600, marginBottom: 4 }}>Anggaran Kos Katering</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#166534' }}>
                          {fmtRM(hargaKatering)}
                        </div>
                        <div style={{ fontSize: 12, color: '#15803d', marginTop: 4 }}>
                          RM{selectedMenu.hargaPerPax} × {bilPax} pax
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Add-ons — only for Pakej Lengkap */}
                {pakej === 'lengkap' && (
                  <div>
                    <FieldLabel>Add-ons (Opsional)</FieldLabel>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                      {ADDONS.map(a => (
                        <label key={a.id} style={{
                          display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                          borderRadius: 6, border: `1.5px solid ${addons.includes(a.id) ? 'var(--c-brass)' : 'var(--c-line)'}`,
                          background: addons.includes(a.id) ? 'rgba(184,148,85,0.05)' : '#fff',
                          cursor: 'pointer', transition: 'all 0.15s',
                        }}>
                          <input type="checkbox" checked={addons.includes(a.id)}
                            onChange={() => toggleAddon(a.id)} style={{ accentColor: 'var(--c-teal)', width: 16, height: 16 }} />
                          <span style={{ fontSize: 22 }}>{a.ikon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{a.label}</div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>{a.deskripsi}</div>
                          </div>
                          <div style={{ fontWeight: 700, color: 'var(--c-brass)', fontSize: 15, whiteSpace: 'nowrap' }}>
                            +{fmtRM(a.harga)}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </WizardCard>
            )}

            {/* ── STEP 4: Maklumat & Hantar ── */}
            {step === 4 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28, alignItems: 'flex-start' }}>
                <WizardCard title="Maklumat Pemohon" subtitle="Sila masukkan maklumat anda" noMargin>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    <div>
                      <FieldLabel>Nama Penuh *</FieldLabel>
                      <input value={namaPemohon} onChange={e => setNamaPemohon(e.target.value)}
                        style={inp} placeholder="Nama penuh" />
                    </div>
                    <div>
                      <FieldLabel>No. Telefon *</FieldLabel>
                      <input value={telefon} onChange={e => setTelefon(e.target.value)}
                        style={inp} placeholder="0123456789" />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>E-mel (Opsional)</FieldLabel>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      style={inp} placeholder="email@example.com" />
                  </div>
                  <div>
                    <FieldLabel>Perihal / Tema Majlis *</FieldLabel>
                    <textarea value={tujuan} onChange={e => setTujuan(e.target.value)}
                      rows={3} style={{ ...inp, resize: 'vertical' }}
                      placeholder="cth: Kenduri Kahwin Anak Perempuan — Tema Rustic" />
                  </div>
                </WizardCard>

                {/* Price Summary */}
                <div style={{ background: 'var(--c-teal-dk)', color: 'var(--c-cream)', padding: '28px 24px', borderRadius: 6, position: 'sticky', top: 100 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', opacity: 0.6, marginBottom: 16 }}>RINGKASAN TEMPAHAN</div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                    <SummaryRow label={`${selectedFasiliti?.nama || 'Dewan'} (${tempoh})`} value={fmtRM(hargaDewan)} />
                    {hargaKatering > 0 && selectedMenu && (
                      <SummaryRow
                        label={`${selectedVendor?.nama} — ${selectedMenu.nama} (${bilPax} pax)`}
                        value={fmtRM(hargaKatering)}
                      />
                    )}
                    {selectedAddonItems.map(a => (
                      <SummaryRow key={a.id} label={a.label} value={`+${fmtRM(a.harga)}`} />
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid rgba(245,239,227,0.15)', paddingTop: 14, marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}>
                      <span>Jumlah</span><span>{fmtRM(jumlahTotal)}</span>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(184,148,85,0.15)', border: '1px solid rgba(184,148,85,0.3)', borderRadius: 4, padding: '12px 14px' }}>
                    <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>DEPOSIT (30%)</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--c-brass-lt)' }}>{fmtRM(deposit)}</div>
                    <div style={{ fontSize: 11, opacity: 0.6, marginTop: 4 }}>Baki: {fmtRM(jumlahTotal - deposit)}</div>
                  </div>

                  <div style={{ marginTop: 14, fontSize: 11, opacity: 0.5, lineHeight: 1.5 }}>
                    * Deposit dibayar setelah tempahan disahkan oleh pihak masjid.
                  </div>
                </div>
              </div>
            )}

            {/* ── Error & Navigation ── */}
            {error && (
              <div style={{ marginTop: 16, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 }}>
              {step > 1 ? (
                <button type="button" onClick={goBack}
                  style={{ padding: '11px 24px', fontSize: 14, background: 'transparent', border: '1.5px solid var(--c-line)', borderRadius: 4, cursor: 'pointer', color: '#374151', fontWeight: 500 }}>
                  ← Kembali
                </button>
              ) : <div />}

              {step < 4 ? (
                <button type="button" onClick={goNext}
                  style={{ padding: '11px 28px', fontSize: 14, background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
                  Seterusnya →
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} disabled={submitting}
                  style={{ padding: '12px 32px', fontSize: 14, background: 'var(--c-brass)', color: '#fff', border: 'none', borderRadius: 4, cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: 700, opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Menghantar…' : '✓ Hantar Permohonan'}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ── CONTACT ── */}
      <section style={{ background: 'var(--c-teal-dk)', color: 'var(--c-cream)', padding: '48px 56px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', gap: 40, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="eyebrow" style={{ color: 'var(--c-brass-lt)', marginBottom: 10 }}>Pertanyaan & Tempahan</div>
            <p style={{ fontSize: 14, opacity: 0.8, maxWidth: 400, lineHeight: 1.6, margin: 0 }}>
              Untuk pertanyaan lanjut atau tempahan segera, hubungi kami terus.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <a href="https://wa.me/60195526799" target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', background: '#25D366', color: '#fff', borderRadius: 4, textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
              WhatsApp Pn Ju <span style={{ opacity: 0.85, fontWeight: 400 }}>019-552 6799</span>
            </a>
            <a href="tel:0378327876"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', background: 'rgba(245,239,227,0.1)', color: 'var(--c-cream)', borderRadius: 4, textDecoration: 'none', fontSize: 14, border: '1px solid rgba(245,239,227,0.2)' }}>
              📞 Talian Pejabat <span style={{ opacity: 0.7 }}>03-7832 7876</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

function StepIndicator({ steps, visualStep }: { steps: { n: number; label: string }[]; visualStep: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 40 }}>
      {steps.map((s, i) => {
        const done = visualStep > i + 1
        const active = visualStep === i + 1
        return (
          <div key={s.n} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 14,
                background: done ? 'var(--c-teal)' : active ? 'var(--c-brass)' : '#e5e7eb',
                color: done || active ? '#fff' : '#9ca3af',
                border: active ? '3px solid rgba(184,148,85,0.3)' : 'none',
              }}>
                {done ? '✓' : i + 1}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: active ? 'var(--c-brass)' : done ? 'var(--c-teal)' : '#9ca3af', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
                {s.label}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, background: done ? 'var(--c-teal)' : '#e5e7eb', margin: '0 8px', marginBottom: 22 }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function WizardCard({ title, subtitle, children, noMargin }: { title: string; subtitle: string; children: React.ReactNode; noMargin?: boolean }) {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--c-line)', borderRadius: 8, padding: '32px', display: 'flex', flexDirection: 'column', gap: 24, ...(noMargin ? {} : {}) }}>
      <div>
        <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>{title}</h2>
        <p style={{ fontSize: 14, color: 'var(--c-muted)', marginTop: 4, margin: 0 }}>{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>
      {children}
    </label>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
      <span style={{ opacity: 0.7, lineHeight: 1.4 }}>{label}</span>
      <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  )
}

function SuccessScreen({ namaPemohon, deposit, jumlahTotal, tarikh, onReset }: {
  namaPemohon: string; deposit: number; jumlahTotal: number; tarikh: string; onReset: () => void
}) {
  const tarikhFmt = tarikh ? new Date(tarikh).toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''
  return (
    <div style={{ marginTop: 40, padding: '48px 40px', background: '#fff', border: '1px solid var(--c-line)', borderRadius: 8, textAlign: 'center', maxWidth: 560, margin: '40px auto 0' }}>
      <div style={{ width: 72, height: 72, background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 20px' }}>✅</div>
      <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 26, color: '#15803d', marginBottom: 8 }}>Permohonan Diterima!</h2>
      <p style={{ fontSize: 15, color: '#166534', lineHeight: 1.7, marginBottom: 4 }}>
        Terima kasih, <strong>{namaPemohon}</strong>.
      </p>
      <p style={{ fontSize: 14, color: '#166534', lineHeight: 1.7, maxWidth: 420, margin: '0 auto 20px' }}>
        Permohonan tempahan untuk <strong>{tarikhFmt}</strong> telah diterima. Pihak masjid akan menghubungi anda dalam masa 1–2 hari bekerja untuk pengesahan dan pembayaran deposit.
      </p>
      <div style={{ padding: '14px 20px', background: '#f0fdf4', borderRadius: 6, display: 'inline-block', marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: '#15803d', marginBottom: 4 }}>DEPOSIT YANG PERLU DIBAYAR</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#166534' }}>RM {deposit.toLocaleString()}</div>
        <div style={{ fontSize: 12, color: '#15803d' }}>daripada jumlah RM {jumlahTotal.toLocaleString()}</div>
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href="https://wa.me/60195526799" target="_blank" rel="noopener noreferrer"
          style={{ padding: '10px 20px', background: '#25D366', color: '#fff', borderRadius: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
          💬 WhatsApp Masjid
        </a>
        <button onClick={onReset}
          style={{ padding: '10px 20px', background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          Buat Tempahan Lain
        </button>
      </div>
    </div>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827', boxSizing: 'border-box',
}
