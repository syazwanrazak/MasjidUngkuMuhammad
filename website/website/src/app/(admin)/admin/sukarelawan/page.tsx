'use client'
import { useState, useEffect, useRef } from 'react'
import { Timestamp } from 'firebase/firestore'
import {
  getAllVolunteerSlots, addVolunteerSlot, updateVolunteerSlot, deleteVolunteerSlot,
  getVolunteerRegistrations, addVolunteerRegistration, deleteVolunteerRegistration,
} from '@/lib/firebase/firestore'
import type { SukarelawanSlot, SukarelawanPendaftaran } from '@/types'

const EMPTY_FORM = { title: '', description: '', date: '', deadline: '', totalSlot: '10', active: true }
const SAIZ_BAJU = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

function toDateInput(ts?: Timestamp) {
  if (!ts) return ''
  return ts.toDate().toISOString().slice(0, 10)
}

function fmt(ts: Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}

function exportCSV(regs: SukarelawanPendaftaran[], slotTitle: string) {
  const header = ['No', 'Nama', 'Telefon', 'Saiz Baju', 'Tarikh Daftar']
  const rows = regs.map((r, i) => [
    i + 1,
    `"${r.name.replace(/"/g, '""')}"`,
    `="${ r.phone}"`,   // force Excel to treat as text, preserving leading zero
    r.saizBaju,
    r.createdAt.toDate().toLocaleDateString('ms-MY'),
  ])
  const csv = [header, ...rows].map(r => r.join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sukarelawan-${slotTitle.replace(/\s+/g, '-')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function downloadTemplate() {
  const csv = 'Nama,Telefon,Saiz Baju\nAhmad bin Ali,0123456789,M\n'
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'template-sukarelawan.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminSukarelawanPage() {
  const [slots, setSlots] = useState<SukarelawanSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SukarelawanSlot | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [selectedSlot, setSelectedSlot] = useState<SukarelawanSlot | null>(null)
  const [registrations, setRegistrations] = useState<SukarelawanPendaftaran[]>([])
  const [loadingReg, setLoadingReg] = useState(false)
  const [deletingRegId, setDeletingRegId] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const importRef = useRef<HTMLInputElement>(null)

  async function load() {
    setLoading(true)
    try { setSlots(await getAllVolunteerSlots()) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function openRegistrations(slot: SukarelawanSlot) {
    setSelectedSlot(slot)
    setImportError('')
    setLoadingReg(true)
    try { setRegistrations(await getVolunteerRegistrations(slot.id)) }
    finally { setLoadingReg(false) }
  }

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
    setSelectedSlot(null)
  }

  function openEdit(slot: SukarelawanSlot) {
    setEditing(slot)
    setForm({
      title: slot.title,
      description: slot.description,
      date: toDateInput(slot.date),
      deadline: toDateInput(slot.deadline),
      totalSlot: String(slot.totalSlot),
      active: slot.active,
    })
    setError('')
    setShowForm(true)
    setSelectedSlot(null)
  }

  function cancel() {
    setShowForm(false)
    setEditing(null)
    setError('')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.date || !form.totalSlot) {
      setError('Sila isi tajuk, tarikh, dan bilangan slot.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload: Omit<SukarelawanSlot, 'id'> = {
        title: form.title.trim(),
        description: form.description.trim(),
        date: Timestamp.fromDate(new Date(form.date)),
        totalSlot: Number(form.totalSlot),
        active: form.active,
        createdAt: editing?.createdAt ?? Timestamp.now(),
      }
      if (form.deadline) payload.deadline = Timestamp.fromDate(new Date(form.deadline))
      if (editing) {
        await updateVolunteerSlot(editing.id, payload)
      } else {
        await addVolunteerSlot(payload)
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
    if (!confirm('Padam slot ini? Semua pendaftaran berkaitan tidak akan dipadam secara automatik.')) return
    setDeletingId(id)
    try {
      await deleteVolunteerSlot(id)
      setSlots(prev => prev.filter(s => s.id !== id))
      if (selectedSlot?.id === id) setSelectedSlot(null)
    } finally {
      setDeletingId(null)
    }
  }

  async function toggleActive(slot: SukarelawanSlot) {
    await updateVolunteerSlot(slot.id, { active: !slot.active })
    setSlots(prev => prev.map(s => s.id === slot.id ? { ...s, active: !s.active } : s))
  }

  async function handleDeleteReg(id: string) {
    if (!confirm('Padam pendaftaran ini?')) return
    setDeletingRegId(id)
    try {
      await deleteVolunteerRegistration(id)
      setRegistrations(prev => prev.filter(r => r.id !== id))
    } finally {
      setDeletingRegId(null)
    }
  }

  async function handleImport(file: File) {
    if (!selectedSlot) return
    setImporting(true)
    setImportError('')
    try {
      const text = await file.text()
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
      // Skip header row
      const dataLines = lines.slice(1)
      if (dataLines.length === 0) { setImportError('Fail CSV kosong atau tiada data.'); return }

      const added: SukarelawanPendaftaran[] = []
      for (const line of dataLines) {
        // Handle quoted fields (e.g. "Ahmad, bin Ali")
        const cols = line.match(/(".*?"|[^,]+)/g)?.map(c => c.replace(/^"|"$/g, '').trim()) ?? []
        const [name, phone, saizBaju] = cols
        if (!name || !phone || !saizBaju) continue
        const validSaiz = SAIZ_BAJU.includes(saizBaju.toUpperCase()) ? saizBaju.toUpperCase() : saizBaju
        const payload: Omit<SukarelawanPendaftaran, 'id'> = {
          slotId: selectedSlot.id,
          name,
          phone,
          saizBaju: validSaiz,
          createdAt: Timestamp.now(),
        }
        const id = await addVolunteerRegistration(payload)
        added.push({ id, ...payload })
      }
      setRegistrations(prev => [...prev, ...added])
      if (importRef.current) importRef.current.value = ''
    } catch {
      setImportError('Gagal import. Pastikan format CSV betul.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          Sukarelawan
        </h1>
        {!showForm && (
          <button onClick={openAdd} style={btnPrimary}>+ Buka Slot Baru</button>
        )}
      </div>

      {/* ── FORM ── */}
      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '28px 32px', marginBottom: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: '#111827' }}>
            {editing ? 'Edit Slot' : 'Buka Slot Sukarelawan Baru'}
          </h2>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Tajuk Aktiviti" required>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} style={inputSt} placeholder="cth: Sukarelawan Korban 1446H" required />
            </Field>
            <Field label="Penerangan">
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} style={{ ...inputSt, resize: 'vertical' }} placeholder="Maklumat tentang aktiviti ini…" />
            </Field>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <Field label="Tarikh Aktiviti" required>
                <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} style={inputSt} required />
              </Field>
              <Field label="Tarikh Tutup Daftar">
                <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} style={inputSt} />
              </Field>
              <Field label="Bilangan Slot" required>
                <input type="number" min="1" value={form.totalSlot} onChange={e => setForm(p => ({ ...p, totalSlot: e.target.value }))} style={inputSt} required />
              </Field>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} />
              Paparkan pada laman awam
            </label>
            {error && (
              <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>{error}</div>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
                {saving ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Buka Slot'}
              </button>
              <button type="button" onClick={cancel} style={btnSecondary}>Batal</button>
            </div>
          </form>
        </div>
      )}

      {/* ── SLOTS TABLE ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden', marginBottom: 28 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : slots.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
            Tiada slot lagi. Klik &ldquo;Buka Slot Baru&rdquo; untuk mula.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tajuk', 'Tarikh', 'Slot', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, i) => (
                <tr key={slot.id} style={{ borderBottom: i < slots.length - 1 ? '1px solid #f3f4f6' : 'none', background: selectedSlot?.id === slot.id ? '#f0fdf4' : 'transparent' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{slot.title}</div>
                    {slot.description && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2, maxWidth: 280 }}>{slot.description}</div>}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151', whiteSpace: 'nowrap' }}>
                    {fmt(slot.date)}
                    {slot.deadline && <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Tutup: {fmt(slot.deadline)}</div>}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>{slot.totalSlot} slot</td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={() => toggleActive(slot)} style={{
                      padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 999, border: 'none', cursor: 'pointer',
                      background: slot.active ? '#dcfce7' : '#f3f4f6',
                      color: slot.active ? '#15803d' : '#6b7280',
                    }}>
                      {slot.active ? 'Aktif' : 'Tersembunyi'}
                    </button>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openRegistrations(slot)} style={{ ...btnSecondary, color: 'var(--c-teal)', borderColor: 'var(--c-teal)' }}>Pendaftaran</button>
                      <button onClick={() => openEdit(slot)} style={btnSecondary}>Edit</button>
                      <button onClick={() => handleDelete(slot.id)} disabled={deletingId === slot.id} style={{ ...btnSecondary, color: '#dc2626', borderColor: '#fecaca' }}>
                        {deletingId === slot.id ? '…' : 'Padam'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── REGISTRATIONS PANEL ── */}
      {selectedSlot && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
          {/* Panel header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: '#111827', margin: 0 }}>Senarai Pendaftaran</h2>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '4px 0 0' }}>{selectedSlot.title}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
                {registrations.length} / {selectedSlot.totalSlot} pendaftar
              </span>

              {/* Template download */}
              <button onClick={downloadTemplate} style={btnSecondary} title="Muat turun template CSV untuk import">
                Template CSV
              </button>

              {/* Import */}
              <button
                onClick={() => importRef.current?.click()}
                disabled={importing}
                style={btnSecondary}
              >
                {importing ? 'Mengimport…' : 'Import CSV'}
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={e => e.target.files?.[0] && handleImport(e.target.files[0])}
              />

              {/* Export */}
              <button
                onClick={() => exportCSV(registrations, selectedSlot.title)}
                disabled={registrations.length === 0}
                style={{ ...btnSecondary, opacity: registrations.length === 0 ? 0.5 : 1 }}
              >
                Export CSV
              </button>

              <button onClick={() => setSelectedSlot(null)} style={{ ...btnSecondary, padding: '6px 12px' }}>Tutup</button>
            </div>
          </div>

          {importError && (
            <div style={{ padding: '10px 24px', background: '#fef2f2', borderBottom: '1px solid #fecaca', fontSize: 13, color: '#b91c1c' }}>{importError}</div>
          )}

          {loadingReg ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
          ) : registrations.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
              Tiada pendaftaran lagi. Import CSV atau tunggu pendaftaran dari laman awam.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                  {['#', 'Nama', 'Telefon', 'Saiz Baju', 'Tarikh Daftar', ''].map((h, i) => (
                    <th key={i} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg, i) => (
                  <tr key={reg.id} style={{ borderBottom: i < registrations.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#9ca3af', width: 40 }}>{i + 1}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#111827' }}>{reg.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>
                      <a href={`tel:${reg.phone}`} style={{ color: 'var(--c-teal)', textDecoration: 'none' }}>{reg.phone}</a>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac' }}>
                        {reg.saizBaju}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {reg.createdAt.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => handleDeleteReg(reg.id)} disabled={deletingRegId === reg.id} style={{ ...btnSecondary, color: '#dc2626', borderColor: '#fecaca', padding: '5px 10px', fontSize: 12 }}>
                        {deletingRegId === reg.id ? '…' : 'Padam'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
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
