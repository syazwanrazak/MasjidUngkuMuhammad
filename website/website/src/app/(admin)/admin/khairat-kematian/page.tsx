'use client'
import { useState, useEffect } from 'react'
import { getAllKhairat, getAllKariah } from '@/lib/firebase/firestore'
import type { KhairatKematian, Kariah, KhairatStatus } from '@/types'

type Filter = 'semua' | KhairatStatus | 'tamat_soon'

function fmtDate(ts: import('firebase/firestore').Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })
}
function daysLeft(ts: import('firebase/firestore').Timestamp) {
  return Math.ceil((ts.toMillis() - Date.now()) / 86400000)
}
// Convert Malaysian number to WhatsApp international format (e.g. 0123456789 → 60123456789)
function waPhone(tel: string): string {
  const clean = tel.replace(/[\s\-\(\)\+]/g, '')
  if (clean.startsWith('60')) return clean
  if (clean.startsWith('0'))  return '60' + clean.slice(1)
  return clean
}
function waLink(tel: string, nama: string, tarikhTamat: string): string {
  const msg = encodeURIComponent(
    `Assalamualaikum ${nama},\n\nKeahlian Khairat Kematian anda di Masjid Al-Itisam akan tamat pada *${tarikhTamat}*.\n\nSila layari portal kariah untuk memperbaharui keahlian anda:\nhttps://masjidalitisam.vercel.app/kariah/khairat\n\nTerima kasih. 🤲`
  )
  return `https://wa.me/${waPhone(tel)}?text=${msg}`
}

const STATUS_STYLE: Record<KhairatStatus, React.CSSProperties> = {
  aktif:   { background: '#dcfce7', color: '#15803d' },
  tamat:   { background: '#fee2e2', color: '#b91c1c' },
  pending: { background: '#fef9c3', color: '#854d0e' },
}

export default function AdminKhairatPage() {
  const [khairat, setKhairat]       = useState<KhairatKematian[]>([])
  const [kariah, setKariah]         = useState<Map<string, Kariah>>(new Map())
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState<Filter>('semua')
  const [sending, setSending]       = useState(false)
  const [sendResult, setSendResult] = useState<string>('')

  useEffect(() => {
    Promise.all([getAllKhairat(), getAllKariah()]).then(([kh, ka]) => {
      setKhairat(kh)
      setKariah(new Map(ka.map(k => [k.uid, k])))
    }).finally(() => setLoading(false))
  }, [])

  const counts = {
    semua:      khairat.length,
    aktif:      khairat.filter(k => k.status === 'aktif').length,
    pending:    khairat.filter(k => k.status === 'pending').length,
    tamat:      khairat.filter(k => k.status === 'tamat').length,
    tamat_soon: khairat.filter(k => k.status === 'aktif' && daysLeft(k.tarikhTamat) <= 30 && daysLeft(k.tarikhTamat) > 0).length,
  }

  const filtered = khairat.filter(k => {
    if (filter === 'semua')      return true
    if (filter === 'tamat_soon') return k.status === 'aktif' && daysLeft(k.tarikhTamat) <= 30 && daysLeft(k.tarikhTamat) > 0
    return k.status === filter
  })

  // Expiring-soon members with email
  const expiringSoonList = khairat
    .filter(k => k.status === 'aktif' && daysLeft(k.tarikhTamat) <= 30 && daysLeft(k.tarikhTamat) > 0)
    .map(k => {
      const member = kariah.get(k.kariahId)
      return { k, member }
    })
    .filter(({ member }) => !!member?.email)

  async function sendReminders() {
    if (!expiringSoonList.length) return
    setSending(true); setSendResult('')
    try {
      const recipients = expiringSoonList.map(({ k, member }) => ({
        name: member!.nama,
        email: member!.email,
        tarikhTamat: fmtDate(k.tarikhTamat),
        daysLeft: daysLeft(k.tarikhTamat),
      }))
      const res = await fetch('/api/send-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients }),
      })
      const data = await res.json()
      setSendResult(`✓ ${data.sent} e-mel berjaya dihantar${data.failed ? `, ${data.failed} gagal` : ''}.`)
    } catch {
      setSendResult('Gagal menghantar e-mel. Sila cuba semula.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>
          Khairat Kematian
        </h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>Semak status keahlian dan hantar peringatan.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Jumlah', value: counts.semua, color: '#6b7280' },
          { label: 'Aktif', value: counts.aktif, color: '#16a34a' },
          { label: 'Akan Tamat (30h)', value: counts.tamat_soon, color: '#b45309' },
          { label: 'Tamat', value: counts.tamat, color: '#b91c1c' },
          { label: 'Pending', value: counts.pending, color: '#1d4ed8' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '16px 20px', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontFamily: 'var(--f-display)', fontWeight: 500, color: s.color }}>
              {loading ? '—' : s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Send reminder */}
      {counts.tamat_soon > 0 && (
        <div style={{ marginBottom: 20, padding: '16px 20px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 13, color: '#854d0e', fontWeight: 500 }}>
            ⚠️ <strong>{counts.tamat_soon} ahli</strong> keahlian akan tamat dalam 30 hari.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {sendResult && <span style={{ fontSize: 12, color: '#15803d' }}>{sendResult}</span>}
            <button
              onClick={sendReminders}
              disabled={sending}
              style={{
                padding: '8px 18px', fontSize: 12, fontWeight: 700, borderRadius: 4, cursor: sending ? 'not-allowed' : 'pointer',
                background: sending ? '#9ca3af' : '#854d0e', color: '#fff', border: 'none',
              }}
            >
              {sending ? 'Menghantar…' : `📧 Hantar Peringatan E-mel (${expiringSoonList.length})`}
            </button>
          </div>
        </div>
      )}

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {([
          { key: 'semua', label: 'Semua' },
          { key: 'aktif', label: 'Aktif' },
          { key: 'tamat_soon', label: '⚠️ Akan Tamat' },
          { key: 'tamat', label: 'Tamat' },
          { key: 'pending', label: 'Pending' },
        ] as { key: Filter; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '7px 14px', fontSize: 12, fontWeight: 500, borderRadius: 999, border: 'none', cursor: 'pointer',
              background: filter === tab.key ? 'var(--c-teal)' : '#f3f4f6',
              color: filter === tab.key ? 'var(--c-cream)' : '#374151',
            }}
          >
            {tab.label} ({counts[tab.key]})
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Memuatkan…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>Tiada rekod.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
                {['Ahli', 'Status', 'Tarikh Mula', 'Tarikh Tamat', 'Baki', 'Penjanaan', 'No. Transaksi', 'Hantar Peringatan'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const member = kariah.get(item.kariahId)
                const days   = daysLeft(item.tarikhTamat)
                const warn   = item.status === 'aktif' && days <= 30 && days > 0
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6', background: warn ? '#fffbeb' : 'transparent' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{member?.nama ?? '—'}</div>
                      {member?.telefon && <a href={`tel:${member.telefon}`} style={{ fontSize: 12, color: 'var(--c-teal)', textDecoration: 'none' }}>{member.telefon}</a>}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, ...STATUS_STYLE[item.status] }}>
                        {item.status === 'aktif' ? 'Aktif' : item.status === 'pending' ? 'Pending' : 'Tamat'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>{fmtDate(item.tarikhMula)}</td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>{fmtDate(item.tarikhTamat)}</td>
                    <td style={{ padding: '14px 16px', fontSize: 13, fontWeight: 600, color: warn ? '#b91c1c' : days <= 0 ? '#b91c1c' : '#374151' }}>
                      {days <= 0 ? 'Tamat' : `${days}h`}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151', textAlign: 'center' }}>{item.renewals}x</td>
                    <td style={{ padding: '14px 16px', fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>{item.transactionId ?? '—'}</td>
                    <td style={{ padding: '14px 16px' }}>
                      {member?.telefon ? (
                        <a
                          href={waLink(member.telefon, member.nama, fmtDate(item.tarikhTamat))}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            padding: '5px 12px', borderRadius: 4, fontSize: 12, fontWeight: 600,
                            background: '#dcfce7', color: '#15803d',
                            border: '1px solid #86efac', textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                          </svg>
                          WhatsApp
                        </a>
                      ) : (
                        <span style={{ fontSize: 11, color: '#d1d5db' }}>Tiada no.</span>
                      )}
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
