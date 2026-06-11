'use client'
import { useState } from 'react'
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth'
import { auth, adminAuthEmail } from '@/lib/firebase/config'
import { useAuth } from '@/hooks/useAuth'

type Step = 'idle' | 'saving' | 'done'

export default function KatalaluanPage() {
  const { admin } = useAuth()
  const [currentPw, setCurrentPw]   = useState('')
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew]         = useState(false)
  const [error, setError]   = useState<string | null>(null)
  const [step, setStep]     = useState<Step>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (newPw.length < 6)        { setError('Kata laluan baru mestilah sekurang-kurangnya 6 aksara.'); return }
    if (newPw !== confirmPw)     { setError('Kata laluan baru dan pengesahan tidak sepadan.'); return }
    if (newPw === currentPw)     { setError('Kata laluan baru mestilah berbeza daripada kata laluan semasa.'); return }

    setStep('saving')
    try {
      const user = auth.currentUser
      if (!user || !admin?.username) throw new Error('Tiada sesi aktif.')

      // Reauthenticate first — Firebase requires this before sensitive operations
      const credential = EmailAuthProvider.credential(
        adminAuthEmail(admin.username),
        currentPw,
      )
      await reauthenticateWithCredential(user, credential)

      // Now safe to update the password
      await updatePassword(user, newPw)

      // Clear all fields on success
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
      setStep('done')
    } catch (err: unknown) {
      setStep('idle')
      const code = (err as { code?: string })?.code
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('Kata laluan semasa tidak betul.')
      } else if (code === 'auth/too-many-requests') {
        setError('Terlalu banyak percubaan. Cuba lagi sebentar.')
      } else if (code === 'auth/weak-password') {
        setError('Kata laluan terlalu lemah. Gunakan sekurang-kurangnya 6 aksara.')
      } else {
        setError('Gagal menukar kata laluan. Cuba lagi.')
      }
    }
  }

  return (
    <div style={{ maxWidth: 520 }}>
      {/* ── Header ── */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', marginBottom: 4 }}>
          Tukar Kata Laluan
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280' }}>
          Log masuk sebagai <code style={{ background: '#f3f4f6', padding: '1px 7px', borderRadius: 4, fontSize: 13 }}>{admin?.username ?? '…'}</code>
        </p>
      </div>

      {/* ── Success state ── */}
      {step === 'done' ? (
        <div style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10,
          padding: '28px 32px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
            Kata laluan berjaya ditukar!
          </div>
          <p style={{ fontSize: 13, color: '#4b7a5f', marginBottom: 20 }}>
            Gunakan kata laluan baru anda pada log masuk seterusnya.
          </p>
          <button
            onClick={() => setStep('idle')}
            style={{
              padding: '8px 20px', background: '#166534', color: '#fff',
              border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Tutup
          </button>
        </div>
      ) : (
        /* ── Form ── */
        <div style={{
          background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: 10, padding: '28px 32px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}>
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6,
              padding: '10px 14px', marginBottom: 20,
              fontSize: 13, color: '#b91c1c', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Current password */}
            <div style={{ marginBottom: 18 }}>
              <FieldLabel>KATA LALUAN SEMASA</FieldLabel>
              <PasswordInput
                value={currentPw}
                onChange={setCurrentPw}
                show={showCurrent}
                onToggle={() => setShowCurrent(p => !p)}
                placeholder="Masukkan kata laluan semasa"
                autoComplete="current-password"
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #f3f4f6', margin: '20px 0' }} />

            {/* New password */}
            <div style={{ marginBottom: 18 }}>
              <FieldLabel>KATA LALUAN BARU</FieldLabel>
              <PasswordInput
                value={newPw}
                onChange={setNewPw}
                show={showNew}
                onToggle={() => setShowNew(p => !p)}
                placeholder="Min. 6 aksara"
                autoComplete="new-password"
              />
              {/* Strength indicator */}
              {newPw.length > 0 && <StrengthBar password={newPw} />}
            </div>

            {/* Confirm new password */}
            <div style={{ marginBottom: 24 }}>
              <FieldLabel>SAHKAN KATA LALUAN BARU</FieldLabel>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  required
                  value={confirmPw}
                  onChange={e => setConfirmPw(e.target.value)}
                  placeholder="Taip semula kata laluan baru"
                  autoComplete="new-password"
                  style={{
                    ...inp,
                    borderColor: confirmPw && confirmPw !== newPw ? '#fca5a5' : '#d1d5db',
                  }}
                />
                {confirmPw && (
                  <span style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    fontSize: 16,
                  }}>
                    {confirmPw === newPw ? '✓' : '✗'}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={step === 'saving'}
              style={{
                width: '100%', padding: '11px',
                background: step === 'saving' ? '#9ca3af' : 'var(--c-teal)',
                color: '#fff', border: 'none', borderRadius: 6,
                fontSize: 14, fontWeight: 700,
                cursor: step === 'saving' ? 'not-allowed' : 'pointer',
                letterSpacing: '0.02em', transition: 'background 0.15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {step === 'saving' ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                  </svg>
                  Menukar…
                </>
              ) : 'Tukar Kata Laluan'}
            </button>
          </form>
        </div>
      )}

      {/* ── Info note ── */}
      <div style={{
        marginTop: 20, padding: '14px 18px',
        background: '#fffbeb', border: '1px solid #fde68a',
        borderRadius: 8, fontSize: 12, color: '#92400e', lineHeight: 1.6,
      }}>
        <strong>📌 Nota untuk Superadmin:</strong> Fungsi ini hanya menukar kata laluan akaun anda sendiri.
        Untuk menetapkan semula kata laluan pengguna lain, minta mereka log masuk dan tukar sendiri di sini.
        Jika mereka terlupa kata laluan, <strong>buang dan tambah semula</strong> akaun mereka dari halaman Pengguna.
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label style={{
      display: 'block', fontSize: 11, fontWeight: 700,
      color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6,
    }}>
      {children}
    </label>
  )
}

function PasswordInput({ value, onChange, show, onToggle, placeholder, autoComplete }: {
  value: string
  onChange: (v: string) => void
  show: boolean
  onToggle: () => void
  placeholder: string
  autoComplete?: string
}) {
  return (
    <div style={{ position: 'relative' }}>
      <input
        type={show ? 'text' : 'password'}
        required
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        style={{ ...inp, paddingRight: 72 }}
      />
      <button
        type="button"
        onClick={onToggle}
        style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#6b7280', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
        }}
      >
        {show ? 'SEMBUNYI' : 'TUNJUK'}
      </button>
    </div>
  )
}

function StrengthBar({ password }: { password: string }) {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const levels = [
    { label: 'Lemah',    color: '#ef4444' },
    { label: 'Sederhana', color: '#f97316' },
    { label: 'Kuat',     color: '#eab308' },
    { label: 'Sangat Kuat', color: '#22c55e' },
  ]
  const level = levels[score - 1] ?? levels[0]

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            background: i <= score ? level.color : '#e5e7eb',
            transition: 'background 0.2s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: 11, color: level.color, fontWeight: 600 }}>{level.label}</div>
    </div>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box', outline: 'none',
}
