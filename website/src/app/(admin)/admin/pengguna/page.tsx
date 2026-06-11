'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'
import { useAuth } from '@/hooks/useAuth'
import { firebaseConfig, adminAuthEmail, resetAdminPasswordFn } from '@/lib/firebase/config'
import { getAdmins, setAdmin, deleteAdmin } from '@/lib/firebase/firestore'
import type { Admin, AdminRole } from '@/types'

// ── Helpers ──────────────────────────────────────────────────

/** Username rules: lowercase letters, numbers, dot, underscore. 3–20 chars. */
const USERNAME_RE = /^[a-z0-9._]{3,20}$/

function validateUsername(u: string): string | null {
  if (!u) return 'Nama pengguna diperlukan.'
  if (u.length < 3) return 'Min. 3 aksara.'
  if (u.length > 20) return 'Maks. 20 aksara.'
  if (!USERNAME_RE.test(u)) return 'Hanya huruf kecil, nombor, titik (.) dan garis bawah (_) dibenarkan.'
  return null
}

/**
 * Creates a Firebase Auth user using the synthetic email derived from username.
 * Uses a secondary app instance so the current superadmin session is NOT affected.
 */
async function createAuthUser(username: string, password: string): Promise<string> {
  const tempApp = initializeApp(firebaseConfig, `tmp-${Date.now()}`)
  try {
    const tempAuth = getAuth(tempApp)
    const cred = await createUserWithEmailAndPassword(tempAuth, adminAuthEmail(username), password)
    return cred.user.uid
  } finally {
    await deleteApp(tempApp)
  }
}

// ── Page ──────────────────────────────────────────────────────

const EMPTY_FORM = { name: '', username: '', password: '', role: 'ajk' as AdminRole }

export default function AdminPenggunaPage() {
  const { admin: currentAdmin } = useAuth()
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showPw, setShowPw] = useState(false)

  // ── Reset password modal ──────────────────────────────────
  const [resetTarget, setResetTarget] = useState<Admin | null>(null)
  const [resetPw, setResetPw] = useState('')
  const [resetShowPw, setResetShowPw] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    getAdmins().then(setAdmins).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (currentAdmin?.role !== 'superadmin') {
    return (
      <div style={{ padding: 64, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <p style={{ color: '#6b7280', fontSize: 14 }}>Akses terhad kepada superadmin sahaja.</p>
      </div>
    )
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const usernameError = validateUsername(form.username)
    if (usernameError) { setError(usernameError); return }
    if (form.password.length < 6) { setError('Kata laluan min. 6 aksara.'); return }

    // Check username not already taken
    if (admins.some(a => a.username === form.username)) {
      setError('Nama pengguna ini sudah digunakan. Pilih nama lain.')
      return
    }

    setSaving(true)
    try {
      const uid = await createAuthUser(form.username, form.password)
      await setAdmin(uid, {
        name: form.name,
        username: form.username,
        role: form.role,
        createdAt: Timestamp.now(),
      })
      setForm(EMPTY_FORM)
      setShowForm(false)
      load()
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code
      if (code === 'auth/email-already-in-use') setError('Nama pengguna ini sudah didaftarkan.')
      else if (code === 'auth/weak-password')   setError('Kata laluan terlalu lemah (min. 6 aksara).')
      else setError('Gagal menambah pengguna. Cuba lagi.')
    } finally {
      setSaving(false)
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    if (!resetTarget) return
    setResetError(null)
    if (resetPw.length < 6) { setResetError('Kata laluan mestilah sekurang-kurangnya 6 aksara.'); return }
    setResetting(true)
    try {
      await resetAdminPasswordFn(resetTarget.uid, resetPw)
      setResetTarget(null)
      setResetPw('')
      alert(`✅ Kata laluan "${resetTarget.username}" berjaya ditukar.`)
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? ''
      if (msg.includes('6 aksara')) setResetError('Kata laluan mestilah sekurang-kurangnya 6 aksara.')
      else if (msg.includes('unauthenticated')) setResetError('Sesi tamat. Sila log masuk semula.')
      else if (msg.includes('permission-denied')) setResetError('Hanya superadmin yang dibenarkan.')
      else setResetError('Gagal menukar kata laluan. Cuba lagi.')
    } finally {
      setResetting(false)
    }
  }

  async function handleDelete(uid: string) {
    if (uid === currentAdmin?.uid) { alert('Tidak boleh memadam akaun sendiri.'); return }
    if (!confirm('Buang pengguna ini dari panel admin?\n\nAkaun log masuk mereka akan kekal wujud tetapi tidak dapat akses panel.')) return
    setDeleting(uid)
    await deleteAdmin(uid).catch(() => {})
    setDeleting(null)
    load()
  }

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', marginBottom: 4 }}>
            Pengurusan Pengguna
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280' }}>{admins.length} pentadbir berdaftar</p>
        </div>
        <button
          onClick={() => { setShowForm(p => !p); setError(null) }}
          style={{
            padding: '10px 20px', fontSize: 13,
            background: showForm ? '#6b7280' : 'var(--c-teal)',
            color: '#fff', border: 'none', borderRadius: 6,
            fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s',
          }}
        >
          {showForm ? '✕ Batal' : '+ Tambah Admin'}
        </button>
      </div>

      {/* ── Add form ── */}
      {showForm && (
        <div style={{
          background: '#fff', border: '1px solid #e5e7eb',
          borderRadius: 10, padding: '28px 32px', marginBottom: 24,
          boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: '#111827' }}>
            Tambah Pentadbir Baru
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 24 }}>
            Akaun log masuk akan dicipta secara automatik.
          </p>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6,
              padding: '10px 14px', marginBottom: 16,
              fontSize: 13, color: '#b91c1c',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleAddAdmin}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 16 }}>

              <div>
                <Label>NAMA PENUH *</Label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  style={inp}
                  placeholder="Contoh: Ahmad bin Ali"
                />
              </div>

              <div>
                <Label>NAMA PENGGUNA *</Label>
                <input
                  required
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value.toLowerCase().replace(/\s/g, '') }))}
                  style={inp}
                  placeholder="cth: ahmad_ali"
                  maxLength={20}
                />
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                  Huruf kecil, nombor, titik (.) dan garis bawah (_) sahaja. 3–20 aksara.
                </div>
              </div>

              <div>
                <Label>KATA LALUAN AWAL *</Label>
                <div style={{ position: 'relative' }}>
                  <input
                    required
                    type={showPw ? 'text' : 'password'}
                    minLength={6}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    style={{ ...inp, paddingRight: 70 }}
                    placeholder="Min. 6 aksara"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(p => !p)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#6b7280', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
                    }}
                  >
                    {showPw ? 'SEMBUNYI' : 'TUNJUK'}
                  </button>
                </div>
              </div>

              <div>
                <Label>PERANAN</Label>
                <select
                  value={form.role}
                  onChange={e => setForm(p => ({ ...p, role: e.target.value as AdminRole }))}
                  style={inp}
                >
                  <option value="ajk">AJK — Akses terhad</option>
                  <option value="superadmin">Superadmin — Akses penuh</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '10px 24px',
                  background: saving ? '#9ca3af' : 'var(--c-teal)',
                  color: '#fff', border: 'none', borderRadius: 6,
                  fontSize: 14, fontWeight: 600,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'background 0.15s',
                }}
              >
                {saving && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                  </svg>
                )}
                {saving ? 'Mencipta akaun…' : 'Cipta Akaun & Tambah'}
              </button>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>
                Maklumkan kata laluan awal kepada pengguna selepas ini.
              </span>
            </div>
          </form>
        </div>
      )}

      {/* ── Admin list ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280', fontSize: 13 }}>Memuatkan…</div>
        ) : admins.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280', fontSize: 13 }}>Tiada pentadbir lagi.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Nama', 'Nama Pengguna', 'Peranan', 'Tindakan'].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '11px 16px',
                    fontSize: 11, fontWeight: 700, color: '#6b7280',
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admins.map(a => (
                <tr
                  key={a.uid}
                  style={{
                    borderBottom: '1px solid #f3f4f6',
                    background: a.uid === currentAdmin?.uid ? '#f0fdf4' : 'transparent',
                  }}
                >
                  <td style={{ padding: '13px 16px', fontWeight: 600, color: '#111827' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                        background: a.role === 'superadmin' ? '#fef3c7' : '#dbeafe',
                        color: a.role === 'superadmin' ? '#92400e' : '#1e40af',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700,
                      }}>
                        {a.name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div>
                        <div>{a.name}</div>
                        {a.uid === currentAdmin?.uid && (
                          <span style={{
                            fontSize: 10, color: '#059669', fontWeight: 700,
                            background: '#d1fae5', padding: '1px 6px', borderRadius: 999,
                          }}>Anda</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    <code style={{
                      fontSize: 13, color: '#374151',
                      background: '#f3f4f6', padding: '2px 8px', borderRadius: 4,
                    }}>
                      {a.username ?? '—'}
                    </code>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    <span style={{
                      fontSize: 11, padding: '3px 10px', borderRadius: 999, fontWeight: 700,
                      background: a.role === 'superadmin' ? '#fef3c7' : '#dbeafe',
                      color: a.role === 'superadmin' ? '#92400e' : '#1e40af',
                    }}>
                      {a.role === 'superadmin' ? 'Superadmin' : 'AJK'}
                    </span>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    {a.uid !== currentAdmin?.uid ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        {/* Reset password */}
                        <button
                          onClick={() => { setResetTarget(a); setResetPw(''); setResetError(null) }}
                          style={{
                            fontSize: 12, color: '#1d4ed8', background: 'none',
                            border: '1px solid #bfdbfe', borderRadius: 4,
                            cursor: 'pointer', fontWeight: 600,
                            padding: '4px 10px', transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#eff6ff'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}
                        >
                          🔑 Reset
                        </button>
                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(a.uid)}
                          disabled={deleting === a.uid}
                          style={{
                            fontSize: 12, color: '#dc2626', background: 'none',
                            border: '1px solid #fecaca', borderRadius: 4,
                            cursor: 'pointer', fontWeight: 600,
                            padding: '4px 10px', transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fef2f2'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}
                        >
                          {deleting === a.uid ? '…' : 'Buang'}
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: '#9ca3af' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Reset Password Modal ── */}
      {resetTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }}
          onClick={e => { if (e.target === e.currentTarget) { setResetTarget(null); setResetPw('') } }}
        >
          <div style={{
            background: '#fff', borderRadius: 12, padding: '32px 36px',
            width: '100%', maxWidth: 440,
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          }}>
            {/* Modal header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
                  🔑 Tetapkan Semula Kata Laluan
                </div>
                <div style={{ fontSize: 13, color: '#6b7280' }}>
                  Pengguna:{' '}
                  <code style={{ background: '#f3f4f6', padding: '1px 7px', borderRadius: 4 }}>
                    {resetTarget.username}
                  </code>
                  {' '}({resetTarget.name})
                </div>
              </div>
              <button
                onClick={() => { setResetTarget(null); setResetPw('') }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#9ca3af', lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {resetError && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6,
                padding: '10px 14px', marginBottom: 16,
                fontSize: 13, color: '#b91c1c',
              }}>
                ⚠️ {resetError}
              </div>
            )}

            <form onSubmit={handleResetPassword}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>
                  KATA LALUAN BARU *
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={resetShowPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoFocus
                    value={resetPw}
                    onChange={e => setResetPw(e.target.value)}
                    placeholder="Min. 6 aksara"
                    style={{ ...inp, paddingRight: 72 }}
                  />
                  <button
                    type="button"
                    onClick={() => setResetShowPw(p => !p)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#6b7280', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
                    }}
                  >
                    {resetShowPw ? 'SEMBUNYI' : 'TUNJUK'}
                  </button>
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>
                  Maklumkan kata laluan baru ini kepada pengguna secara selamat (contoh: WhatsApp).
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="submit"
                  disabled={resetting}
                  style={{
                    flex: 1, padding: '10px',
                    background: resetting ? '#9ca3af' : '#1d4ed8',
                    color: '#fff', border: 'none', borderRadius: 6,
                    fontSize: 14, fontWeight: 600,
                    cursor: resetting ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}
                >
                  {resetting ? 'Menukar…' : '✓ Tukar Kata Laluan'}
                </button>
                <button
                  type="button"
                  onClick={() => { setResetTarget(null); setResetPw('') }}
                  style={{
                    padding: '10px 16px', background: 'none',
                    border: '1px solid #e5e7eb', borderRadius: 6,
                    fontSize: 14, color: '#6b7280', cursor: 'pointer', fontWeight: 500,
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label style={{
      display: 'block', fontSize: 11, fontWeight: 700,
      color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6,
    }}>
      {children}
    </label>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box',
}
