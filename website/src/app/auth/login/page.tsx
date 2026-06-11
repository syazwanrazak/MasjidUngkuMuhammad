'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username.trim(), password)
      router.push('/admin')
    } catch {
      setError('Nama pengguna atau kata laluan tidak sah.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-teal-dk)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'relative', width: '100%', maxWidth: 400,
        background: 'var(--c-cream)', borderRadius: 4, padding: '48px 40px',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <img src="/logo.png" alt="Masjid Al-Itisam" style={{ height: 110, width: 'auto', marginBottom: 12 }} />
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 500, color: 'var(--c-ink)' }}>
            Al-Itisam Admin
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 4 }}>
            Panel Pengurusan Masjid
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--c-ink)', marginBottom: 8 }}>
              NAMA PENGGUNA
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
              placeholder="contoh: ahmad_ali"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--c-ink)', marginBottom: 8 }}>
              KATA LALUAN
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: 72 }}
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 11, fontWeight: 600, color: 'var(--c-muted)',
                  letterSpacing: '0.04em',
                }}
              >
                {showPw ? 'SEMBUNYI' : 'TUNJUK'}
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              marginBottom: 16, padding: '10px 14px',
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 2, fontSize: 13, color: '#b91c1c',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '14px',
              background: loading ? 'var(--c-muted)' : 'var(--c-teal)',
              color: 'var(--c-cream)', border: 'none', borderRadius: 2,
              fontSize: 14, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.05em', transition: 'background 0.2s',
            }}
          >
            {loading ? 'Sedang log masuk…' : 'Log Masuk'}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 11, color: 'var(--c-muted)' }}>
          Akses terhad kepada pentadbir masjid sahaja.
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', fontSize: 14,
  border: '1px solid var(--c-line)', borderRadius: 2,
  background: 'var(--c-cream-2)', color: 'var(--c-ink)',
  outline: 'none', boxSizing: 'border-box',
}
