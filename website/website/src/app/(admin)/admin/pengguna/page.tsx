'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { useAuth } from '@/hooks/useAuth'
import { getAdmins, setAdmin, deleteAdmin } from '@/lib/firebase/firestore'
import type { Admin, AdminRole } from '@/types'

export default function AdminPenggunaPage() {
  const { admin: currentAdmin } = useAuth()
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ uid: '', name: '', email: '', role: 'ajk' as AdminRole })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    getAdmins().then(setAdmins).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  // Only superadmin can access this page
  if (currentAdmin?.role !== 'superadmin') {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <p style={{ color: '#6b7280' }}>Akses terhad kepada superadmin sahaja.</p>
      </div>
    )
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await setAdmin(form.uid, { name: form.name, email: form.email, role: form.role, createdAt: Timestamp.now() })
      setForm({ uid: '', name: '', email: '', role: 'ajk' })
      setShowForm(false)
      load()
    } catch {
      alert('Gagal menambah pengguna.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(uid: string) {
    if (uid === currentAdmin?.uid) { alert('Tidak boleh memadam akaun sendiri.'); return }
    if (!confirm('Padam pengguna ini?')) return
    setDeleting(uid)
    await deleteAdmin(uid).catch(() => {})
    setDeleting(null)
    load()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Pengurusan Pengguna</h1>
        <button onClick={() => setShowForm(prev => !prev)} style={{
          padding: '10px 20px', fontSize: 13, background: 'var(--c-teal)', color: 'var(--c-cream)',
          border: 'none', borderRadius: 4, fontWeight: 600, cursor: 'pointer',
        }}>
          {showForm ? 'Batal' : '+ Tambah Admin'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '28px', marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: '#111827' }}>Tambah Pentadbir Baru</h2>
          <form onSubmit={handleAddAdmin} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <Label>UID FIREBASE AUTH *</Label>
              <input required value={form.uid} onChange={e => setForm(p => ({ ...p, uid: e.target.value }))} style={inp} placeholder="uid dari Firebase" />
            </div>
            <div>
              <Label>NAMA *</Label>
              <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} style={inp} />
            </div>
            <div>
              <Label>E-MEL *</Label>
              <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} style={inp} />
            </div>
            <div>
              <Label>PERANAN</Label>
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value as AdminRole }))} style={inp}>
                <option value="ajk">AJK</option>
                <option value="superadmin">Superadmin</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" disabled={saving} style={{
                padding: '10px 24px', background: saving ? '#6b7280' : 'var(--c-teal)',
                color: 'var(--c-cream)', border: 'none', borderRadius: 4, fontSize: 14, fontWeight: 600, cursor: 'pointer',
              }}>
                {saving ? 'Menyimpan…' : 'Tambah Pentadbir'}
              </button>
            </div>
          </form>
          <p style={{ marginTop: 16, fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>
            Nota: Pengguna mesti sudah mendaftar melalui Firebase Authentication. Dapatkan UID mereka dari Firebase Console → Authentication → Users.
          </p>
        </div>
      )}

      {/* Admin list */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Nama', 'E-mel', 'Peranan', 'Tindakan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admins.map(a => (
                <tr key={a.uid} style={{ borderBottom: '1px solid #f3f4f6', background: a.uid === currentAdmin?.uid ? '#f0fdf4' : 'transparent' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 500, color: '#111827' }}>
                    {a.name}
                    {a.uid === currentAdmin?.uid && <span style={{ marginLeft: 8, fontSize: 10, color: '#059669', fontWeight: 700 }}>(Anda)</span>}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>{a.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600,
                      background: a.role === 'superadmin' ? '#fef3c7' : '#dbeafe',
                      color: a.role === 'superadmin' ? '#92400e' : '#1e40af',
                    }}>
                      {a.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {a.uid !== currentAdmin?.uid && (
                      <button
                        onClick={() => handleDelete(a.uid)}
                        disabled={deleting === a.uid}
                        style={{ fontSize: 12, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                      >
                        {deleting === a.uid ? '…' : 'Buang'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>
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
