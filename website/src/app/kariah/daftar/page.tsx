'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useKariahAuth } from '@/hooks/useKariahAuth'
import { Timestamp } from 'firebase/firestore'
import type { Jantina } from '@/types'

export default function KariahDaftarPage() {
  const { register } = useKariahAuth()
  const router = useRouter()

  const [nama, setNama]           = useState('')
  const [noKP, setNoKP]           = useState('')
  const [jantina, setJantina]     = useState<Jantina>('lelaki')
  const [tarikhLahir, setTarikhLahir] = useState('')
  const [alamat, setAlamat]       = useState('')
  const [telefon, setTelefon]     = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [confirm, setConfirm]     = useState('')
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Kata laluan tidak sepadan.'); return }
    if (password.length < 6)  { setError('Kata laluan mesti sekurang-kurangnya 6 aksara.'); return }
    if (!tarikhLahir)         { setError('Sila isi tarikh lahir.'); return }

    setLoading(true)
    try {
      await register(email, password, {
        nama: nama.trim(),
        noKP: noKP.trim(),
        jantina,
        tarikhLahir: Timestamp.fromDate(new Date(tarikhLahir)),
        alamat: alamat.trim(),
        telefon: telefon.trim(),
      })
      router.push('/kariah/dashboard')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('email-already-in-use')) setError('E-mel ini sudah berdaftar.')
      else setError('Pendaftaran gagal. Sila cuba semula.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-teal-dk)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 520, background: 'var(--c-cream)', borderRadius: 4, padding: '48px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <img src="/logo.png" alt="Masjid Al-Itisam" style={{ height: 80, width: 'auto', marginBottom: 12 }} />
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 500, color: 'var(--c-ink)' }}>Daftar Akaun Kariah</div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>Masjid Al-Itisam Shah Alam</div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Nama */}
          <div style={{ marginBottom: 14 }}>
            <label style={labelSt}>Nama Penuh <Req /></label>
            <input required value={nama} onChange={e => setNama(e.target.value)} placeholder="Seperti dalam kad pengenalan" style={inputSt} />
          </div>

          {/* IC + Jantina */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={labelSt}>No. Kad Pengenalan <Req /></label>
              <input required value={noKP} onChange={e => setNoKP(e.target.value)} placeholder="xxxxxx-xx-xxxx" style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Jantina <Req /></label>
              <select value={jantina} onChange={e => setJantina(e.target.value as Jantina)} style={{ ...inputSt, appearance: 'none' }}>
                <option value="lelaki">Lelaki</option>
                <option value="perempuan">Perempuan</option>
              </select>
            </div>
          </div>

          {/* Tarikh lahir + telefon */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={labelSt}>Tarikh Lahir <Req /></label>
              <input type="date" required value={tarikhLahir} onChange={e => setTarikhLahir(e.target.value)} style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>No. Telefon <Req /></label>
              <input required value={telefon} onChange={e => setTelefon(e.target.value)} placeholder="0123456789" style={inputSt} />
            </div>
          </div>

          {/* Alamat */}
          <div style={{ marginBottom: 14 }}>
            <label style={labelSt}>Alamat Kediaman <Req /></label>
            <textarea required value={alamat} onChange={e => setAlamat(e.target.value)} rows={2} placeholder="No. rumah, jalan, kawasan, poskod, negeri" style={{ ...inputSt, resize: 'vertical' }} />
          </div>

          {/* Email + Password */}
          <div style={{ marginBottom: 14 }}>
            <label style={labelSt}>E-mel <Req /></label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="anda@emel.com" style={inputSt} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            <div>
              <label style={labelSt}>Kata Laluan <Req /></label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 aksara" style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Sahkan Kata Laluan <Req /></label>
              <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Ulang kata laluan" style={inputSt} />
            </div>
          </div>

          {error && (
            <div style={{ marginBottom: 16, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 2, fontSize: 13, color: '#b91c1c' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 14, background: loading ? 'var(--c-muted)' : 'var(--c-teal)',
            color: 'var(--c-cream)', border: 'none', borderRadius: 2,
            fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            letterSpacing: '0.05em', transition: 'background 0.2s',
          }}>
            {loading ? 'Mendaftar…' : 'Daftar Akaun'}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--c-ink-2)' }}>
          Sudah ada akaun?{' '}
          <Link href="/kariah/login" style={{ color: 'var(--c-teal)', fontWeight: 600, textDecoration: 'none' }}>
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
