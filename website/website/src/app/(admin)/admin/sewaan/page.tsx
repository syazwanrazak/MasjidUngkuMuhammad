'use client'
import { useState, useEffect } from 'react'
import { getAllTempahan, updateTempahan, deleteTempahan } from '@/lib/firebase/firestore'
import type { SewaanTempahan, SewaanFasilitiId, SewaanStatus } from '@/types'

const FASILITI_LABEL: Record<SewaanFasilitiId, string> = {
  'dewan-itisam': "Dewan I'tisam (Aras 1)",
  'bilik-mesyuarat': 'Bilik Mesyuarat',
  'bilik-kelas': 'Bilik Kelas',
  'dewan-solat': 'Dewan Solat Aras 1',
}

const STATUS_LABEL: Record<SewaanStatus, string> = {
  pending: 'Menunggu',
  disahkan: 'Disahkan',
  ditolak: 'Ditolak',
}

const STATUS_STYLE: Record<SewaanStatus, React.CSSProperties> = {
  pending:   { background: '#fef9c3', color: '#854d0e' },
  disahkan:  { background: '#dcfce7', color: '#15803d' },
  ditolak:   { background: '#fee2e2', color: '#b91c1c' },
}

type Filter = 'semua' | SewaanStatus

function fmt(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function AdminSewaanPage() {
  const [items, setItems] = useState<SewaanTempahan[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('semua')
  const [updating, setUpdating] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [catatan, setCatatan] = useState('')
  const [savingCatatan, setSavingCatatan] = useState(false)

  async function load() {
    setLoading(true)
    try { setItems(await getAllTempahan()) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function setStatus(item: SewaanTempahan, status: SewaanStatus) {
    setUpdating(item.id)
    try {
      await updateTempahan(item.id, { status })
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, status } : i))
    } finally {
      setUpdating(null)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Padam rekod tempahan ini?')) return
    setDeleting(id)
    try {
      await deleteTempahan(id)
      setItems(prev => prev.filter(i => i.id !== id))
      if (expanded === id) setExpanded(null)
    } finally {
      setDeleting(null)
    }
  }

  async function saveCatatan(item: SewaanTempahan) {
    setSavingCatatan(true)
    try {
      await updateTempahan(item.id, { catatanAdmin: catatan })
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, catatanAdmin: catatan } : i))
    } finally {
      setSavingCatatan(false)
    }
  }

  function toggleExpand(id: string, catatanValue: string) {
    if (expanded === id) {
      setExpanded(null)
    } else {
      setExpanded(id)
      setCatatan(catatanValue ?? '')
    }
  }

  const filtered = filter === 'semua' ? items : items.filter(i => i.status === filter)

  const counts = {
    semua: items.length,
    pending: items.filter(i => i.status === 'pending').length,
    disahkan: items.filter(i => i.status === 'disahkan').length,
    ditolak: items.filter(i => i.status === 'ditolak').length,
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          Sewaan Fasiliti
        </h1>
      </div>

      {/* ── FILTER TABS ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {([
          { key: 'semua', label: 'Semua' },
          { key: 'pending', label: 'Menunggu' },
          { key: 'disahkan', label: 'Disahkan' },
          { key: 'ditolak', label: 'Ditolak' },
        ] as { key: Filter; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '7px 16px', fontSize: 13, fontWeight: 500, borderRadius: 999, border: 'none', cursor: 'pointer',
              background: filter === tab.key ? 'var(--c-teal)' : '#f3f4f6',
              color: filter === tab.key ? 'var(--c-cream)' : '#374151',
            }}
          >
            {tab.label}
            <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.75 }}>
              ({counts[tab.key]})
            </span>
          </button>
        ))}
      </div>

      {/* ── TABLE ── */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Memuatkan…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
            Tiada rekod{filter !== 'semua' ? ` berstatus "${STATUS_LABEL[filter as SewaanStatus]}"` : ''}.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Tarikh', 'Fasiliti', 'Pemohon', 'Tempoh / Waktu', 'Status', 'Tindakan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <>
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6', background: expanded === item.id ? '#f9fafb' : 'transparent' }}>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151', whiteSpace: 'nowrap' }}>
                      {fmt(item.tarikh)}
                      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Daftar: {fmt(item.createdAt)}</div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, fontWeight: 500, color: '#111827' }}>
                      {FASILITI_LABEL[item.fasiliti]}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>{item.namaPemohon}</div>
                      <a href={`tel:${item.telefon}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none' }}>{item.telefon}</a>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>
                      <div>{item.tempoh === '5jam' ? '5 Jam' : '10 Jam'}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>Mula: {item.waktuMula}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, ...STATUS_STYLE[item.status] }}>
                        {STATUS_LABEL[item.status]}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {item.status !== 'disahkan' && (
                          <button
                            onClick={() => setStatus(item, 'disahkan')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }}
                          >
                            {updating === item.id ? '…' : 'Sahkan'}
                          </button>
                        )}
                        {item.status !== 'ditolak' && (
                          <button
                            onClick={() => setStatus(item, 'ditolak')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}
                          >
                            {updating === item.id ? '…' : 'Tolak'}
                          </button>
                        )}
                        {item.status !== 'pending' && (
                          <button
                            onClick={() => setStatus(item, 'pending')}
                            disabled={updating === item.id}
                            style={{ ...btnSm, background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}
                          >
                            Semula
                          </button>
                        )}
                        <button onClick={() => toggleExpand(item.id, item.catatanAdmin ?? '')} style={btnSm}>
                          {expanded === item.id ? 'Tutup' : 'Butiran'}
                        </button>
                        <button onClick={() => handleDelete(item.id)} disabled={deleting === item.id} style={{ ...btnSm, color: '#dc2626', borderColor: '#fecaca' }}>
                          {deleting === item.id ? '…' : 'Padam'}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* ── EXPANDED DETAIL ROW ── */}
                  {expanded === item.id && (
                    <tr key={`${item.id}-detail`} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td colSpan={6} style={{ padding: '16px 24px', background: '#f9fafb' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>TUJUAN / PERIHAL</div>
                              <p style={{ fontSize: 14, color: '#111827', lineHeight: 1.6, margin: 0 }}>{item.tujuan}</p>
                            </div>

                            {/* Pakej & Katering */}
                            {item.pakej && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 8 }}>BUTIRAN PAKEJ</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  <div style={{ fontSize: 13, color: '#374151' }}>
                                    <span style={{ fontWeight: 600 }}>Pakej:</span>{' '}
                                    {{ diy: 'Dewan Sahaja (DIY)', katering: 'Dewan + Katering', lengkap: 'Pakej Lengkap' }[item.pakej]}
                                  </div>
                                  {item.jenisAcara && (
                                    <div style={{ fontSize: 13, color: '#374151' }}>
                                      <span style={{ fontWeight: 600 }}>Jenis Acara:</span>{' '}
                                      {{ kenduri: 'Kenduri', nikah: 'Nikah & Resepsi', aqiqah: 'Aqiqah', 'majlis-rasmi': 'Majlis Rasmi', 'lain-lain': 'Lain-lain' }[item.jenisAcara]}
                                    </div>
                                  )}
                                  {item.bilPax && (
                                    <div style={{ fontSize: 13, color: '#374151' }}>
                                      <span style={{ fontWeight: 600 }}>Bil Jemputan:</span> {item.bilPax} pax
                                    </div>
                                  )}
                                  {item.katering && (
                                    <div style={{ padding: '10px 14px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6, marginTop: 4 }}>
                                      <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.06em', marginBottom: 8 }}>KATERING</div>
                                      <div style={{ fontSize: 13, color: '#374151', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                        <div><span style={{ fontWeight: 600 }}>Vendor:</span> {item.katering.vendorNama}</div>
                                        <div><span style={{ fontWeight: 600 }}>Menu:</span> {item.katering.menuNama}</div>
                                        <div><span style={{ fontWeight: 600 }}>RM{item.katering.hargaPerPax}/pax</span> × {item.katering.bilPax} pax = <span style={{ fontWeight: 700, color: 'var(--c-teal)' }}>RM{item.katering.jumlahKatering.toLocaleString()}</span></div>
                                        <div style={{ fontSize: 12, color: '#6b7280' }}>Komisyon masjid: RM{item.katering.komisyonMasjid.toLocaleString()}</div>
                                      </div>
                                    </div>
                                  )}
                                  {item.addons && item.addons.length > 0 && (
                                    <div style={{ fontSize: 13, color: '#374151' }}>
                                      <span style={{ fontWeight: 600 }}>Add-ons:</span> {item.addons.join(', ')}
                                    </div>
                                  )}
                                  {item.jumlahTotal !== undefined && (
                                    <div style={{ marginTop: 4, paddingTop: 8, borderTop: '1px solid #e5e7eb', display: 'flex', gap: 20 }}>
                                      <div style={{ fontSize: 13 }}><span style={{ color: '#6b7280' }}>Jumlah:</span> <span style={{ fontWeight: 700, color: 'var(--c-teal-dk)' }}>RM{item.jumlahTotal.toLocaleString()}</span></div>
                                      <div style={{ fontSize: 13 }}><span style={{ color: '#6b7280' }}>Deposit:</span> <span style={{ fontWeight: 700, color: 'var(--c-brass)' }}>RM{(item.deposit ?? 0).toLocaleString()}</span></div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 6 }}>CATATAN ADMIN</div>
                            <textarea
                              value={catatan}
                              onChange={e => setCatatan(e.target.value)}
                              rows={4}
                              style={{ width: '100%', padding: '8px 10px', fontSize: 13, border: '1px solid #d1d5db', borderRadius: 6, background: '#fff', resize: 'vertical', boxSizing: 'border-box' }}
                              placeholder="Nota dalaman untuk rekod…"
                            />
                            <button onClick={() => saveCatatan(item)} disabled={savingCatatan} style={{ marginTop: 6, padding: '6px 14px', fontSize: 12, background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
                              {savingCatatan ? 'Menyimpan…' : 'Simpan Catatan'}
                            </button>
                            {item.email && (
                              <div style={{ marginTop: 12, fontSize: 13, color: '#374151' }}>
                                <span style={{ fontWeight: 600 }}>E-mel:</span>{' '}
                                <a href={`mailto:${item.email}`} style={{ color: 'var(--c-teal)' }}>{item.email}</a>
                              </div>
                            )}
                          </div>
                        </div>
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

const btnSm: React.CSSProperties = {
  padding: '5px 10px', fontSize: 12, fontWeight: 500,
  border: '1px solid #d1d5db', background: '#f9fafb',
  color: '#374151', borderRadius: 4, cursor: 'pointer',
}
