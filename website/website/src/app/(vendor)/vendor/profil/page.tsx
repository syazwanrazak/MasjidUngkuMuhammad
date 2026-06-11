'use client'
import { useState } from 'react'
import { useVendorAuth } from '@/hooks/useVendorAuth'
import { updateVendor } from '@/lib/firebase/firestore'
import type { MenuKatering } from '@/types'

export default function VendorProfilPage() {
  const { vendor, refreshVendor } = useVendorAuth()

  // Profile form state (initialised when vendor loads)
  const [nama, setNama]           = useState(vendor?.nama ?? '')
  const [deskripsi, setDeskripsi] = useState(vendor?.deskripsi ?? '')
  const [telefon, setTelefon]     = useState(vendor?.telefon ?? '')
  const [whatsapp, setWhatsapp]   = useState(vendor?.whatsapp ?? '')
  const [minPax, setMinPax]       = useState(vendor?.minPax ?? 50)
  const [maxPax, setMaxPax]       = useState(vendor?.maxPax ?? 500)
  const [halalCert, setHalalCert] = useState(vendor?.halalCert ?? false)

  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved]   = useState(false)

  // Menu state
  const [menuItems, setMenuItems]   = useState<MenuKatering[]>(vendor?.menu ?? [])
  const [savingMenu, setSavingMenu] = useState(false)
  const [menuSaved, setMenuSaved]   = useState(false)

  // Add menu form
  const [addingMenu, setAddingMenu] = useState(false)
  const [menuForm, setMenuForm]     = useState({ nama: '', hargaPerPax: '', deskripsi: '' })
  const [editMenuId, setEditMenuId] = useState<string | null>(null)

  const [error, setError] = useState('')

  if (!vendor) return null

  // ── Profile save ─────────────────────────────────────────────

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!vendor) return
    if (!nama.trim())    { setError('Nama perniagaan diperlukan.'); return }
    if (!telefon.trim()) { setError('Nombor telefon diperlukan.'); return }
    if (minPax >= maxPax){ setError('Min pax mesti kurang daripada max pax.'); return }

    setSavingProfile(true)
    try {
      await updateVendor(vendor.id, {
        nama: nama.trim(),
        deskripsi: deskripsi.trim(),
        telefon: telefon.trim(),
        whatsapp: whatsapp.trim() || undefined,
        minPax: Number(minPax),
        maxPax: Number(maxPax),
        halalCert,
      })
      await refreshVendor()
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 3000)
    } catch {
      setError('Gagal menyimpan profil. Sila cuba semula.')
    } finally {
      setSavingProfile(false)
    }
  }

  // ── Menu helpers ─────────────────────────────────────────────

  function startAddMenu() {
    setMenuForm({ nama: '', hargaPerPax: '', deskripsi: '' })
    setEditMenuId(null)
    setAddingMenu(true)
  }

  function startEditMenu(m: MenuKatering) {
    setMenuForm({ nama: m.nama, hargaPerPax: String(m.hargaPerPax), deskripsi: m.deskripsi ?? '' })
    setEditMenuId(m.id)
    setAddingMenu(true)
  }

  function cancelMenu() {
    setAddingMenu(false)
    setEditMenuId(null)
    setMenuForm({ nama: '', hargaPerPax: '', deskripsi: '' })
  }

  function confirmMenu() {
    const { nama: mn, hargaPerPax, deskripsi: md } = menuForm
    if (!mn.trim() || !hargaPerPax) return
    const item: MenuKatering = {
      id: editMenuId ?? Date.now().toString(),
      nama: mn.trim(),
      hargaPerPax: Number(hargaPerPax),
      deskripsi: md.trim() || undefined,
    }
    if (editMenuId) {
      setMenuItems(prev => prev.map(m => m.id === editMenuId ? item : m))
    } else {
      setMenuItems(prev => [...prev, item])
    }
    cancelMenu()
  }

  function removeMenu(id: string) {
    if (!confirm('Padam menu ini?')) return
    setMenuItems(prev => prev.filter(m => m.id !== id))
  }

  async function saveMenu() {
    if (!vendor) return
    setSavingMenu(true)
    setError('')
    try {
      await updateVendor(vendor.id, { menu: menuItems })
      await refreshVendor()
      setMenuSaved(true)
      setTimeout(() => setMenuSaved(false), 3000)
    } catch {
      setError('Gagal menyimpan menu. Sila cuba semula.')
    } finally {
      setSavingMenu(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>
          Profil & Menu
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
          Maklumat ini akan dipaparkan kepada pengguna dalam senarai vendor katering.
        </p>
      </div>

      {error && (
        <div style={{ padding: '10px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>
          {error}
        </div>
      )}

      {/* ── Maklumat Perniagaan ── */}
      <form onSubmit={saveProfile} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.1em', marginBottom: 20 }}>MAKLUMAT PERNIAGAAN</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <FieldLabel>Nama Perniagaan *</FieldLabel>
            <input value={nama} onChange={e => setNama(e.target.value)} style={inp} placeholder="Nama perniagaan anda" />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <FieldLabel>Deskripsi</FieldLabel>
            <textarea value={deskripsi} onChange={e => setDeskripsi(e.target.value)}
              rows={3} style={{ ...inp, resize: 'vertical' }}
              placeholder="Ringkasan perkhidmatan, pengkhususan masakan, pengalaman…" />
          </div>

          <div>
            <FieldLabel>No. Telefon *</FieldLabel>
            <input value={telefon} onChange={e => setTelefon(e.target.value)} style={inp} placeholder="0123456789" />
          </div>
          <div>
            <FieldLabel>No. WhatsApp</FieldLabel>
            <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} style={inp} placeholder="0123456789 (opsional)" />
          </div>

          <div>
            <FieldLabel>Min Pax *</FieldLabel>
            <input type="number" min={1} value={minPax} onChange={e => setMinPax(Number(e.target.value))} style={inp} />
          </div>
          <div>
            <FieldLabel>Max Pax *</FieldLabel>
            <input type="number" min={1} value={maxPax} onChange={e => setMaxPax(Number(e.target.value))} style={inp} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '12px 14px', border: `1.5px solid ${halalCert ? 'var(--c-teal)' : '#e5e7eb'}`, borderRadius: 6, background: halalCert ? 'rgba(31,58,61,0.04)' : '#f9fafb', transition: 'all 0.15s' }}>
              <input type="checkbox" checked={halalCert} onChange={e => setHalalCert(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--c-teal)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-ink)' }}>Sijil Halal JAKIM</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Perniagaan saya mempunyai sijil halal JAKIM yang sah</div>
              </div>
            </label>
          </div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="submit" disabled={savingProfile} style={{
            padding: '11px 28px', background: savingProfile ? '#9ca3af' : 'var(--c-teal)',
            color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600,
            cursor: savingProfile ? 'not-allowed' : 'pointer',
          }}>
            {savingProfile ? 'Menyimpan…' : 'Simpan Profil'}
          </button>
          {profileSaved && (
            <span style={{ fontSize: 13, color: '#15803d', fontWeight: 600 }}>✓ Profil disimpan!</span>
          )}
        </div>
      </form>

      {/* ── Senarai Menu ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.1em' }}>SENARAI MENU</div>
          {!addingMenu && (
            <button onClick={startAddMenu}
              style={{ padding: '7px 14px', background: 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              + Tambah Menu
            </button>
          )}
        </div>

        {/* Menu list */}
        {menuItems.length === 0 && !addingMenu ? (
          <div style={{ padding: '32px', textAlign: 'center', background: '#f9fafb', borderRadius: 6, border: '1px dashed #d1d5db' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🍽️</div>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>Belum ada menu. Tambah menu pertama anda.</p>
            <button onClick={startAddMenu}
              style={{ padding: '8px 18px', background: 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              + Tambah Menu
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: addingMenu ? 16 : 0 }}>
            {menuItems.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#f9fafb', borderRadius: 6, border: '1px solid #e5e7eb' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{m.nama}</div>
                  {m.deskripsi && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{m.deskripsi}</div>}
                </div>
                <div style={{ fontWeight: 700, color: 'var(--c-teal)', fontSize: 15, whiteSpace: 'nowrap' }}>
                  RM{m.hargaPerPax}/pax
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => startEditMenu(m)}
                    style={{ padding: '5px 10px', fontSize: 12, background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer' }}>
                    Edit
                  </button>
                  <button onClick={() => removeMenu(m.id)}
                    style={{ padding: '5px 10px', fontSize: 12, background: 'transparent', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 4, cursor: 'pointer' }}>
                    Padam
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit menu inline form */}
        {addingMenu && (
          <div style={{ padding: '20px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 6, marginTop: menuItems.length > 0 ? 0 : 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#15803d', marginBottom: 12 }}>
              {editMenuId ? 'EDIT MENU' : 'TAMBAH MENU BARU'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <FieldLabel>Nama Menu *</FieldLabel>
                <input value={menuForm.nama} onChange={e => setMenuForm(p => ({ ...p, nama: e.target.value }))}
                  style={inp} placeholder="cth: Nasi Minyak Ayam Ros" />
              </div>
              <div>
                <FieldLabel>Harga per Pax (RM) *</FieldLabel>
                <input type="number" min={1} value={menuForm.hargaPerPax}
                  onChange={e => setMenuForm(p => ({ ...p, hargaPerPax: e.target.value }))}
                  style={inp} placeholder="18" />
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <FieldLabel>Deskripsi Menu (opsional)</FieldLabel>
              <input value={menuForm.deskripsi} onChange={e => setMenuForm(p => ({ ...p, deskripsi: e.target.value }))}
                style={inp} placeholder="cth: Termasuk lauk 5 jenis, air kosong, pencuci mulut" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={confirmMenu} disabled={!menuForm.nama.trim() || !menuForm.hargaPerPax}
                style={{ padding: '8px 18px', background: '#15803d', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: !menuForm.nama.trim() || !menuForm.hargaPerPax ? 0.6 : 1 }}>
                {editMenuId ? 'Kemaskini' : 'Tambah'}
              </button>
              <button onClick={cancelMenu}
                style={{ padding: '8px 14px', background: 'transparent', border: '1px solid #86efac', color: '#15803d', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Save menu button */}
        {menuItems.length > 0 && (
          <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
            <button onClick={saveMenu} disabled={savingMenu}
              style={{ padding: '11px 28px', background: savingMenu ? '#9ca3af' : 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: savingMenu ? 'not-allowed' : 'pointer' }}>
              {savingMenu ? 'Menyimpan…' : 'Simpan Semua Menu'}
            </button>
            {menuSaved && (
              <span style={{ fontSize: 13, color: '#15803d', fontWeight: 600 }}>✓ Menu disimpan!</span>
            )}
          </div>
        )}
      </div>

      {/* Info box */}
      <div style={{ padding: '14px 18px', background: 'rgba(31,58,61,0.05)', border: '1px solid rgba(31,58,61,0.1)', borderRadius: 6, fontSize: 12, color: 'var(--c-muted)', lineHeight: 1.7 }}>
        💡 <strong>Tip:</strong> Tambah sekurang-kurangnya 2–3 pilihan menu dengan harga berbeza untuk menarik pelbagai bajet pelanggan. Nama menu yang jelas membantu pengguna membuat keputusan dengan lebih mudah.
      </div>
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

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827', boxSizing: 'border-box',
}
