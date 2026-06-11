'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { getAllVendors, addVendor, updateVendor, deleteVendor } from '@/lib/firebase/firestore'
import type { VendorKatering, MenuKatering, VendorStatus } from '@/types'

const STATUS_LABEL: Record<VendorStatus, string> = {
  pending: 'Menunggu',
  active: 'Aktif',
  paused: 'Ditangguh',
}
const STATUS_STYLE: Record<VendorStatus, React.CSSProperties> = {
  pending: { background: '#fef9c3', color: '#854d0e' },
  active:  { background: '#dcfce7', color: '#15803d' },
  paused:  { background: '#f3f4f6', color: '#6b7280' },
}

const EMPTY_FORM = {
  nama: '', deskripsi: '', telefon: '', whatsapp: '',
  minPax: 50, maxPax: 500, halalCert: true, komisyon: 10, status: 'pending' as VendorStatus,
}

type Mode = 'list' | 'add' | 'edit'

export default function VendorKateringPage() {
  const [vendors, setVendors] = useState<VendorKatering[]>([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<Mode>('list')
  const [editTarget, setEditTarget] = useState<VendorKatering | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Form state
  const [form, setForm] = useState(EMPTY_FORM)

  // Menu items state (for current vendor being added/edited)
  const [menuItems, setMenuItems] = useState<MenuKatering[]>([])
  const [menuForm, setMenuForm] = useState({ nama: '', hargaPerPax: '', deskripsi: '' })
  const [addingMenu, setAddingMenu] = useState(false)

  async function load() {
    setLoading(true)
    try { setVendors(await getAllVendors()) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  function startAdd() {
    setForm(EMPTY_FORM)
    setMenuItems([])
    setEditTarget(null)
    setMode('add')
  }

  function startEdit(v: VendorKatering) {
    setForm({
      nama: v.nama, deskripsi: v.deskripsi, telefon: v.telefon,
      whatsapp: v.whatsapp || '', minPax: v.minPax, maxPax: v.maxPax,
      halalCert: v.halalCert, komisyon: v.komisyon, status: v.status,
    })
    setMenuItems([...v.menu])
    setEditTarget(v)
    setMode('edit')
  }

  function cancelForm() {
    setMode('list')
    setEditTarget(null)
    setMenuForm({ nama: '', hargaPerPax: '', deskripsi: '' })
    setAddingMenu(false)
  }

  function addMenuRow() {
    const { nama, hargaPerPax, deskripsi } = menuForm
    if (!nama.trim() || !hargaPerPax) return
    const item: MenuKatering = {
      id: Date.now().toString(),
      nama: nama.trim(),
      hargaPerPax: Number(hargaPerPax),
      deskripsi: deskripsi.trim() || undefined,
    }
    setMenuItems(prev => [...prev, item])
    setMenuForm({ nama: '', hargaPerPax: '', deskripsi: '' })
    setAddingMenu(false)
  }

  function removeMenu(id: string) {
    setMenuItems(prev => prev.filter(m => m.id !== id))
  }

  async function handleSave() {
    if (!form.nama.trim() || !form.telefon.trim()) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        menu: menuItems,
        minPax: Number(form.minPax),
        maxPax: Number(form.maxPax),
        komisyon: Number(form.komisyon),
      }
      if (mode === 'add') {
        await addVendor({ ...payload, createdAt: Timestamp.now() })
      } else if (editTarget) {
        await updateVendor(editTarget.id, payload)
      }
      await load()
      cancelForm()
    } finally {
      setSaving(false)
    }
  }

  async function quickStatus(id: string, status: VendorStatus) {
    await updateVendor(id, { status })
    setVendors(prev => prev.map(v => v.id === id ? { ...v, status } : v))
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam vendor ini? Semua data menu juga akan dipadam.')) return
    setDeleting(id)
    try {
      await deleteVendor(id)
      setVendors(prev => prev.filter(v => v.id !== id))
      if (expandedId === id) setExpandedId(null)
    } finally {
      setDeleting(null)
    }
  }

  // ── Form UI ───────────────────────────────────────────────────

  if (mode === 'add' || mode === 'edit') {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <button onClick={cancelForm} style={{ ...btnSm, padding: '7px 14px' }}>← Kembali</button>
          <h1 style={{ fontSize: 22, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>
            {mode === 'add' ? 'Tambah Vendor Katering' : `Edit: ${editTarget?.nama}`}
          </h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
          {/* Left — Vendor Info */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
            <div style={sectionHead}>Maklumat Vendor</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <Field label="Nama Vendor *">
                <input value={form.nama} onChange={e => setForm(p => ({ ...p, nama: e.target.value }))} style={inp} placeholder="cth: Katering Seri Wangi" />
              </Field>
              <Field label="Deskripsi">
                <textarea value={form.deskripsi} onChange={e => setForm(p => ({ ...p, deskripsi: e.target.value }))} rows={3} style={{ ...inp, resize: 'vertical' }} placeholder="Ringkasan perkhidmatan vendor…" />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="No. Telefon *">
                  <input value={form.telefon} onChange={e => setForm(p => ({ ...p, telefon: e.target.value }))} style={inp} placeholder="0123456789" />
                </Field>
                <Field label="WhatsApp (opsional)">
                  <input value={form.whatsapp} onChange={e => setForm(p => ({ ...p, whatsapp: e.target.value }))} style={inp} placeholder="0123456789" />
                </Field>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <Field label="Min Pax">
                  <input type="number" value={form.minPax} onChange={e => setForm(p => ({ ...p, minPax: Number(e.target.value) }))} style={inp} />
                </Field>
                <Field label="Max Pax">
                  <input type="number" value={form.maxPax} onChange={e => setForm(p => ({ ...p, maxPax: Number(e.target.value) }))} style={inp} />
                </Field>
                <Field label="Komisyon Masjid (%)">
                  <input type="number" min={0} max={50} value={form.komisyon} onChange={e => setForm(p => ({ ...p, komisyon: Number(e.target.value) }))} style={inp} />
                </Field>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Status">
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as VendorStatus }))} style={inp}>
                    <option value="pending">Menunggu</option>
                    <option value="active">Aktif</option>
                    <option value="paused">Ditangguh</option>
                  </select>
                </Field>
                <Field label="Sijil Halal JAKIM">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.halalCert} onChange={e => setForm(p => ({ ...p, halalCert: e.target.checked }))} style={{ width: 16, height: 16, accentColor: 'var(--c-teal)' }} />
                    <span style={{ fontSize: 14, color: '#374151' }}>Halal disahkan ✓</span>
                  </label>
                </Field>
              </div>
            </div>
          </div>

          {/* Right — Menu Items */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={sectionHead}>Senarai Menu</div>
              {!addingMenu && (
                <button onClick={() => setAddingMenu(true)} style={{ ...btnSm, background: 'var(--c-teal)', color: '#fff', border: 'none' }}>
                  + Tambah Menu
                </button>
              )}
            </div>

            {menuItems.length === 0 && !addingMenu && (
              <div style={{ padding: '24px', textAlign: 'center', color: '#9ca3af', fontSize: 13, background: '#f9fafb', borderRadius: 6 }}>
                Belum ada menu. Tambah menu untuk vendor ini.
              </div>
            )}

            {/* Menu list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: addingMenu ? 16 : 0 }}>
              {menuItems.map(m => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: '#f9fafb', borderRadius: 6, border: '1px solid #e5e7eb' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{m.nama}</div>
                    {m.deskripsi && <div style={{ fontSize: 12, color: '#6b7280' }}>{m.deskripsi}</div>}
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--c-teal)', fontSize: 14, whiteSpace: 'nowrap' }}>RM{m.hargaPerPax}/pax</div>
                  <button onClick={() => removeMenu(m.id)} style={{ padding: '4px 8px', fontSize: 12, color: '#dc2626', background: 'transparent', border: '1px solid #fecaca', borderRadius: 4, cursor: 'pointer' }}>
                    Padam
                  </button>
                </div>
              ))}
            </div>

            {/* Add menu form */}
            {addingMenu && (
              <div style={{ padding: '16px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#15803d', marginBottom: 12 }}>TAMBAH MENU BARU</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Field label="Nama Menu *">
                    <input value={menuForm.nama} onChange={e => setMenuForm(p => ({ ...p, nama: e.target.value }))} style={inp} placeholder="cth: Nasi Minyak Ayam Ros" />
                  </Field>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <Field label="Harga per Pax (RM) *">
                      <input type="number" min={1} value={menuForm.hargaPerPax} onChange={e => setMenuForm(p => ({ ...p, hargaPerPax: e.target.value }))} style={inp} placeholder="cth: 18" />
                    </Field>
                    <Field label="Deskripsi (opsional)">
                      <input value={menuForm.deskripsi} onChange={e => setMenuForm(p => ({ ...p, deskripsi: e.target.value }))} style={inp} placeholder="cth: Lauk 5 jenis" />
                    </Field>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={addMenuRow} style={{ padding: '8px 16px', background: '#15803d', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      Tambah
                    </button>
                    <button onClick={() => { setAddingMenu(false); setMenuForm({ nama: '', hargaPerPax: '', deskripsi: '' }) }} style={btnSm}>
                      Batal
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Save button */}
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <button onClick={handleSave} disabled={saving || !form.nama.trim() || !form.telefon.trim()}
            style={{ padding: '12px 32px', background: 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 14, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Menyimpan…' : mode === 'add' ? 'Simpan Vendor' : 'Kemaskini Vendor'}
          </button>
          <button onClick={cancelForm} style={{ ...btnSm, padding: '12px 24px', fontSize: 14 }}>Batal</button>
        </div>
      </div>
    )
  }

  // ── List view ──────────────────────────────────────────────────

  const activeCount = vendors.filter(v => v.status === 'active').length
  const pendingCount = vendors.filter(v => v.status === 'pending').length

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>
            Vendor Katering
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>
            {activeCount} vendor aktif · {pendingCount} menunggu kelulusan
          </p>
        </div>
        <button onClick={startAdd}
          style={{ padding: '10px 20px', background: 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          + Tambah Vendor
        </button>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : vendors.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🍽️</div>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>Belum ada vendor. Tambah vendor pertama untuk mula.</p>
            <button onClick={startAdd} style={{ padding: '10px 24px', background: 'var(--c-teal)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              + Tambah Vendor
            </button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Vendor', 'Kapasiti', 'Menu', 'Komisyon', 'Halal', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {vendors.map(v => (
                <>
                  <tr key={v.id} style={{ borderBottom: '1px solid #f3f4f6', background: expandedId === v.id ? '#f9fafb' : 'transparent' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{v.nama}</div>
                        {v.uid && (
                          <span style={{ padding: '2px 6px', background: '#ede9fe', color: '#6d28d9', borderRadius: 999, fontSize: 10, fontWeight: 700 }}>
                            Self-reg
                          </span>
                        )}
                      </div>
                      <a href={`tel:${v.telefon}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none', display: 'block' }}>{v.telefon}</a>
                      {v.email && <div style={{ fontSize: 11, color: '#9ca3af' }}>✉ {v.email}</div>}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>
                      {v.minPax}–{v.maxPax} pax
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>
                      {v.menu.length} menu
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>
                      {v.komisyon}%
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {v.halalCert
                        ? <span style={{ padding: '3px 8px', background: '#dcfce7', color: '#15803d', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>✓ HALAL</span>
                        : <span style={{ fontSize: 12, color: '#9ca3af' }}>—</span>
                      }
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, ...STATUS_STYLE[v.status] }}>
                        {STATUS_LABEL[v.status]}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {v.status !== 'active' && (
                          <button onClick={() => quickStatus(v.id, 'active')} style={{ ...btnSm, background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }}>
                            Aktifkan
                          </button>
                        )}
                        {v.status === 'active' && (
                          <button onClick={() => quickStatus(v.id, 'paused')} style={{ ...btnSm, background: '#f3f4f6', color: '#6b7280', border: '1px solid #d1d5db' }}>
                            Tangguh
                          </button>
                        )}
                        <button onClick={() => startEdit(v)} style={btnSm}>Edit</button>
                        <button onClick={() => setExpandedId(expandedId === v.id ? null : v.id)} style={btnSm}>
                          {expandedId === v.id ? 'Tutup' : 'Menu'}
                        </button>
                        <button onClick={() => handleDelete(v.id)} disabled={deleting === v.id} style={{ ...btnSm, color: '#dc2626', borderColor: '#fecaca' }}>
                          {deleting === v.id ? '…' : 'Padam'}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded menu row */}
                  {expandedId === v.id && (
                    <tr key={`${v.id}-menu`} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td colSpan={7} style={{ padding: '16px 24px', background: '#f9fafb' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 12 }}>SENARAI MENU</div>
                        {v.menu.length === 0 ? (
                          <p style={{ fontSize: 13, color: '#9ca3af' }}>Tiada menu ditambah. Klik Edit untuk tambah menu.</p>
                        ) : (
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {v.menu.map(m => (
                              <div key={m.id} style={{ padding: '10px 16px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6, minWidth: 180 }}>
                                <div style={{ fontWeight: 600, fontSize: 14 }}>{m.nama}</div>
                                {m.deskripsi && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{m.deskripsi}</div>}
                                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--c-teal)', marginTop: 6 }}>RM{m.hargaPerPax}/pax</div>
                              </div>
                            ))}
                          </div>
                        )}
                        {v.whatsapp && (
                          <a href={`https://wa.me/60${v.whatsapp}`} target="_blank" rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14, padding: '7px 14px', background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', borderRadius: 4, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                            💬 WhatsApp Vendor
                          </a>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

const sectionHead: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: '#6b7280',
  letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 18,
}

const btnSm: React.CSSProperties = {
  padding: '5px 10px', fontSize: 12, fontWeight: 500,
  border: '1px solid #d1d5db', background: '#f9fafb',
  color: '#374151', borderRadius: 4, cursor: 'pointer',
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827', boxSizing: 'border-box',
}
