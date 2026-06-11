'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useVendorAuth } from '@/hooks/useVendorAuth'

export default function VendorDaftarPage() {
  const { register } = useVendorAuth()
  const router       = useRouter()

  // Business info
  const [nama, setNama]           = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [telefon, setTelefon]     = useState('')
  const [whatsapp, setWhatsapp]   = useState('')
  const [minPax, setMinPax]       = useState(50)
  const [maxPax, setMaxPax]       = useState(500)
  const [halalCert, setHalalCert] = useState(false)

  // Account
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [confirm, setConfirm]     = useState('')

  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep]     = useState<1 | 2>(1)

  function goToStep2(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!nama.trim())    { setError('Sila masukkan nama perniagaan.'); return }
    if (!telefon.trim()) { setError('Sila masukkan nombor telefon.'); return }
    if (minPax >= maxPax){ setError('Min pax mestilah kurang daripada max pax.'); return }
    setStep(2)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Kata laluan tidak sepadan.'); return }
    if (password.length < 6)  { setError('Kata laluan mesti sekurang-kurangnya 6 aksara.'); return }

    setLoading(true)
    try {
      await register(email, password, {
        nama: nama.trim(),
        deskripsi: deskripsi.trim(),
        telefon: telefon.trim(),
        whatsapp: whatsapp.trim() || undefined,
        minPax: Number(minPax),
        maxPax: Number(maxPax),
        halalCert,
      })
      router.push('/vendor/dashboard')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('email-already-in-use')) setError('E-mel ini sudah didaftarkan. Cuba log masuk.')
      else if (msg.includes('weak-password'))   setError('Kata laluan terlalu lemah.')
      else setError('Pendaftaran gagal. Sila cuba semula.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-teal-dk)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 560, background: 'var(--c-cream)', borderRadius: 4, padding: '48px 40px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <img src="/logo.png" alt="Masjid Al-Itisam" style={{ height: 80, width: 'auto', marginBottom: 12 }} />
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 500, color: 'var(--c-teal-dk)' }}>
            Daftar Sebagai Vendor Katering
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>
            Masjid Al-Itisam Shah Alam
          </div>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
          {[{ n: 1, label: 'Maklumat Perniagaan' }, { n: 2, label: 'Akaun' }].map((s, i) => (
            <div key={s.n} style={{ display: 'flex', alignItems: 'center', flex: i === 0 ? 1 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 13,
                  background: step > s.n ? 'var(--c-teal)' : step === s.n ? 'var(--c-brass)' : '#e5e7eb',
                  color: step >= s.n ? '#fff' : '#9ca3af',
                }}>
                  {step > s.n ? '✓' : s.n}
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: step >= s.n ? 'var(--c-teal-dk)' : '#9ca3af' }}>
                  {s.label}
                </span>
              </div>
              {i === 0 && <div style={{ flex: 1, height: 2, background: step > 1 ? 'var(--c-teal)' : '#e5e7eb', margin: '0 12px' }} />}
            </div>
          ))}
        </div>

        {/* ── Step 1: Maklumat Perniagaan ── */}
        {step === 1 && (
          <form onSubmit={goToStep2}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelSt}>Nama Perniagaan <Req /></label>
                <input required value={nama} onChange={e => setNama(e.target.value)}
                  placeholder="cth: Katering Seri Wangi" style={inputSt} />
              </div>

              <div>
                <label style={labelSt}>Deskripsi Perkhidmatan</label>
                <textarea value={deskripsi} onChange={e => setDeskripsi(e.target.value)}
                  rows={3} placeholder="Ringkasan perkhidmatan, pengkhususan masakan, pengalaman…"
                  style={{ ...inputSt, resize: 'vertical' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelSt}>No. Telefon <Req /></label>
                  <input required value={telefon} onChange={e => setTelefon(e.target.value)}
                    placeholder="0123456789" style={inputSt} />
                </div>
                <div>
                  <label style={labelSt}>No. WhatsApp</label>
                  <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)}
                    placeholder="0123456789 (opsional)" style={inputSt} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelSt}>Min Pax <Req /></label>
                  <input type="number" min={1} required value={minPax}
                    onChange={e => setMinPax(Number(e.target.value))} style={inputSt} />
                </div>
                <div>
                  <label style={labelSt}>Max Pax <Req /></label>
                  <input type="number" min={1} required value={maxPax}
                    onChange={e => setMaxPax(Number(e.target.value))} style={inputSt} />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '12px 14px', border: `1.5px solid ${halalCert ? 'var(--c-teal)' : 'var(--c-line)'}`, borderRadius: 4, background: halalCert ? 'rgba(31,58,61,0.04)' : '#fafafa', transition: 'all 0.15s' }}>
                <input type="checkbox" checked={halalCert} onChange={e => setHalalCert(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: 'var(--c-teal)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-ink)' }}>Sijil Halal JAKIM</div>
                  <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>Perniagaan saya mempunyai sijil halal JAKIM yang sah</div>
                </div>
              </label>

              {error && <ErrorBox msg={error} />}

              <button type="submit" style={{
                width: '100%', padding: 14, background: 'var(--c-teal)',
                color: 'var(--c-cream)', border: 'none', borderRadius: 2,
                fontSize: 14, fontWeight: 600, cursor: 'pointer', letterSpacing: '0.05em',
              }}>
                Seterusnya →
              </button>
            </div>
          </form>
        )}

        {/* ── Step 2: Akaun ── */}
        {step === 2 && (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20, padding: '14px 16px', background: 'rgba(31,58,61,0.06)', borderRadius: 4 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--c-teal)', letterSpacing: '0.06em', marginBottom: 4 }}>
                PERNIAGAAN YANG DIDAFTARKAN
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-ink)' }}>{nama}</div>
              <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>
                {halalCert ? '✓ Halal JAKIM' : '—'} · {minPax}–{maxPax} pax · 📞 {telefon}
              </div>
              <button type="button" onClick={() => setStep(1)}
                style={{ marginTop: 8, fontSize: 12, color: 'var(--c-teal)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
                Edit maklumat perniagaan
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelSt}>E-mel <Req /></label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="emel@perniagaan.com" style={inputSt} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelSt}>Kata Laluan <Req /></label>
                  <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 6 aksara" style={inputSt} />
                </div>
                <div>
                  <label style={labelSt}>Sahkan Kata Laluan <Req /></label>
                  <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
                    placeholder="Ulang kata laluan" style={inputSt} />
                </div>
              </div>

              <div style={{ padding: '12px 14px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 4, fontSize: 12, color: '#15803d', lineHeight: 1.6 }}>
                ✅ Selepas mendaftar, profil anda akan disemak oleh pihak masjid sebelum diaktifkan. Anda akan dihubungi dalam 1–2 hari bekerja.
              </div>

              {error && <ErrorBox msg={error} />}

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setStep(1)}
                  style={{ flex: 1, padding: 14, background: 'transparent', border: '1.5px solid var(--c-line)', color: 'var(--c-ink)', borderRadius: 2, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                  ← Kembali
                </button>
                <button type="submit" disabled={loading}
                  style={{ flex: 2, padding: 14, background: loading ? 'var(--c-muted)' : 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 2, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.05em' }}>
                  {loading ? 'Mendaftar…' : 'Daftar Akaun'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--c-ink-2)' }}>
          Sudah ada akaun?{' '}
          <Link href="/vendor/login" style={{ color: 'var(--c-teal)', fontWeight: 600, textDecoration: 'none' }}>
            Log masuk
          </Link>
        </div>
      </div>
    </div>
  )
}

function Req() {
  return <span style={{ color: '#dc2626' }}>*</span>
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 2, fontSize: 13, color: '#b91c1c' }}>
      {msg}
    </div>
  )
}

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em',
  color: 'var(--c-ink)', marginBottom: 6, textTransform: 'uppercase',
}
const inputSt: React.CSSProperties = {
  width: '100%', padding: '10px 12px', fontSize: 13,
  border: '1px solid var(--c-line)', borderRadius: 2,
  background: '#fafafa', color: 'var(--c-ink)',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'var(--f-body)',
}
