'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useVendorAuth } from '@/hooks/useVendorAuth'

export default function VendorLoginPage() {
  const { login } = useVendorAuth()
  const router    = useRouter()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      router.push('/vendor/dashboard')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('vendor')) setError(msg)
      else setError('E-mel atau kata laluan tidak sah.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-teal-dk)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 400, background: 'var(--c-cream)', borderRadius: 4, padding: '48px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <img src="/logo.png" alt="Masjid Al-Itisam" style={{ height: 88, width: 'auto', marginBottom: 14 }} />
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 500, color: 'var(--c-teal-dk)' }}>
            Portal Vendor
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>
            Masjid Al-Itisam Shah Alam
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>E-MEL</label>
            <input
              type="email" required value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="anda@perniagaan.com"
              style={inputSt}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelSt}>KATA LALUAN</label>
            <input
              type="password" required value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={inputSt}
            />
          </div>

          {error && (
            <div style={{ marginBottom: 16, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 2, fontSize: 13, color: '#b91c1c' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 14,
            background: loading ? 'var(--c-muted)' : 'var(--c-teal)',
            color: 'var(--c-cream)', border: 'none', borderRadius: 2,
            fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            letterSpacing: '0.05em', transition: 'background 0.2s',
          }}>
            {loading ? 'Sedang log masuk…' : 'Log Masuk'}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--c-ink-2)' }}>
          Vendor baru?{' '}
          <Link href="/vendor/daftar" style={{ color: 'var(--c-teal)', fontWeight: 600, textDecoration: 'none' }}>
            Daftar perniagaan anda
          </Link>
        </div>

        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(31,58,61,0.05)', borderRadius: 4, fontSize: 12, color: 'var(--c-muted)', lineHeight: 1.6 }}>
          💡 Akaun vendor memerlukan kelulusan masjid sebelum aktif. Hubungi pejabat masjid setelah mendaftar.
        </div>
      </div>
    </div>
  )
}

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em',
  color: 'var(--c-ink)', marginBottom: 8, textTransform: 'uppercase',
}
const inputSt: React.CSSProperties = {
  width: '100%', padding: '10px 14px', fontSize: 14,
  border: '1px solid var(--c-line)', borderRadius: 2,
  background: '#fafafa', color: 'var(--c-ink)',
  outline: 'none', boxSizing: 'border-box',
}
