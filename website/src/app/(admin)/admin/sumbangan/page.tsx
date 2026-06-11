'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { getKeperluan, addKeperluan, updateKeperluan, deleteKeperluan } from '@/lib/firebase/firestore'
import type { SumbanganItem } from '@/types'

const EMPTY_FORM = { title: '', targetAmount: '', collectedAmount: '', description: '', active: true }

export default function AdminSumbanganPage() {
  const [items, setItems] = useState<SumbanganItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SumbanganItem | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      setItems(await getKeperluan())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  function openEdit(item: SumbanganItem) {
    setEditing(item)
    setForm({
      title: item.title,
      targetAmount: String(item.targetAmount),
      collectedAmount: item.collectedAmount > 0 ? String(item.collectedAmount) : '',
      description: item.description ?? '',
      active: item.active,
    } as typeof EMPTY_FORM & { active: boolean })
    setError('')
    setShowForm(true)
  }

  function cancel() {
    setShowForm(false)
    setEditing(null)
    setError('')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const target = Number(form.targetAmount)
    if (!form.title.trim() || !target) { setError('Sila isi tajuk dan jumlah sasaran.'); return }
    setSaving(true)
    setError('')
    try {
      const payload: Omit<SumbanganItem, 'id'> = {
        title: form.title.trim(),
        targetAmount: target,
        collectedAmount: Number(form.collectedAmount) || 0,
        description: form.description.trim() || undefined,
        active: (form as typeof form & { active: boolean }).active ?? true,
        createdAt: editing?.createdAt ?? Timestamp.now(),
      } as Omit<SumbanganItem, 'id'>
      if (!payload.description) delete (payload as Partial<SumbanganItem>).description
      if (editing) {
        await updateKeperluan(editing.id, payload)
      } else {
        await addKeperluan(payload)
      }
      await load()
      cancel()
    } catch {
      setError('Berlaku ralat. Sila cuba lagi.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam item ini?')) return
    setDeletingId(id)
    try {
      await deleteKeperluan(id)
      setItems(prev => prev.filter(i => i.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  async function toggleActive(item: SumbanganItem) {
    await updateKeperluan(item.id, { active: !item.active })
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, active: !i.active } : i))
  }

  const formActive = (form as typeof form & { active: boolean }).active

  return (
    <div>
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          Keperluan Sumbangan
        </h1>
        {!showForm && (
          <button onClick={openAdd} style={btnPrimary}>
            + Tambah Item
          </button>
        )}
      </div>

      {/* ── FORM ── */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '28px 32px', marginBottom: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: '#111827' }}>
            {editing ? 'Edit Item' : 'Tambah Item Baru'}
          </h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Tajuk Keperluan" required>
              <input
                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                style={inputSt} placeholder="cth: Baik pulih tandas lelaki" required
              />
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Jumlah Sasaran (RM)" required>
                <input
                  type="number" min="1" value={form.targetAmount}
                  onChange={e => setForm(p => ({ ...p, targetAmount: e.target.value }))}
                  style={inputSt} placeholder="10000" required
                />
              </Field>
              <Field label="Jumlah Terkumpul (RM)">
                <input
                  type="number" min="0" value={form.collectedAmount}
                  onChange={e => setForm(p => ({ ...p, collectedAmount: e.target.value }))}
                  style={inputSt} placeholder="0"
                />
              </Field>
            </div>

            <Field label="Penerangan (Pilihan)">
              <textarea
                value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={3} style={{ ...inputSt, resize: 'vertical' }}
                placeholder="Maklumat tambahan tentang keperluan ini…"
              />
            </Field>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox" checked={formActive ?? true}
                onChange={e => setForm(p => ({ ...p, active: e.target.checked } as typeof p & { active: boolean }))}
              />
              Paparkan pada laman awam
            </label>

            {error && (
              <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
                {saving ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Tambah'}
              </button>
              <button type="button" onClick={cancel} style={btnSecondary}>Batal</button>
            </div>
          </form>
        </div>
      )}

      {/* ── LIST ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
            Tiada item lagi. Klik &ldquo;Tambah Item&rdquo; untuk mula.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tajuk', 'Terkumpul / Sasaran', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const pct = item.targetAmount > 0 ? Math.min((item.collectedAmount / item.targetAmount) * 100, 100) : 0
                return (
                  <tr key={item.id} style={{ borderBottom: i < items.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{item.title}</div>
                      {item.description && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{item.description}</div>}
                    </td>
                    <td style={{ padding: '14px 16px', minWidth: 200 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 6 }}>
                        RM {item.collectedAmount.toLocaleString()} / RM {item.targetAmount.toLocaleString()}
                      </div>
                      <div style={{ height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: pct >= 100 ? '#16a34a' : 'var(--c-teal)', borderRadius: 3, transition: 'width 0.3s' }} />
                      </div>
                      <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>{Math.round(pct)}% terkumpul</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <button onClick={() => toggleActive(item)} style={{
                        padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 999, border: 'none', cursor: 'pointer',
                        background: item.active ? '#dcfce7' : '#f3f4f6',
                        color: item.active ? '#15803d' : '#6b7280',
                      }}>
                        {item.active ? 'Aktif' : 'Tersembunyi'}
                      </button>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => openEdit(item)} style={btnSecondary}>Edit</button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          style={{ ...btnSecondary, color: '#dc2626', borderColor: '#fecaca' }}
                        >
                          {deletingId === item.id ? '…' : 'Padam'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6, letterSpacing: '0.06em' }}>
        {label.toUpperCase()}{required && <span style={{ color: '#dc2626' }}> *</span>}
      </label>
      {children}
    </div>
  )
}

const inputSt: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827',
  boxSizing: 'border-box', outline: 'none',
}

const btnPrimary: React.CSSProperties = {
  padding: '10px 20px', background: 'var(--c-teal)', color: 'var(--c-cream)',
  border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer',
}

const btnSecondary: React.CSSProperties = {
  padding: '7px 14px', fontSize: 13, border: '1px solid #d1d5db',
  background: '#f9fafb', color: '#374151', borderRadius: 4, cursor: 'pointer',
}
