'use client'
import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'
import { TopNav } from '@/components/public/TopNav'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { getActiveVolunteerSlots, getAllVolunteerRegistrations, addVolunteerRegistration } from '@/lib/firebase/firestore'
import type { SukarelawanSlot, SukarelawanPendaftaran } from '@/types'

const EMPTY_FORM = { name: '', phone: '', saizBaju: '' }
const SAIZ_BAJU = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

function fmt(ts: Timestamp) {
  return ts.toDate().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function SukarelawanPage() {
  const [slots, setSlots] = useState<SukarelawanSlot[]>([])
  const [registrations, setRegistrations] = useState<SukarelawanPendaftaran[]>([])
  const [loading, setLoading] = useState(true)
  const [openSlotId, setOpenSlotId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [successSlotId, setSuccessSlotId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getActiveVolunteerSlots(), getAllVolunteerRegistrations()])
      .then(([s, r]) => { setSlots(s); setRegistrations(r) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function countFor(slotId: string) {
    return registrations.filter(r => r.slotId === slotId).length
  }

  function openForm(slotId: string) {
    setOpenSlotId(slotId)
    setForm(EMPTY_FORM)
    setError('')
    setSuccessSlotId(null)
  }

  function closeForm() {
    setOpenSlotId(null)
    setError('')
  }

  async function handleSubmit(e: React.FormEvent, slot: SukarelawanSlot) {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.saizBaju) { setError('Sila isi nama, nombor telefon, dan saiz baju.'); return }
    const taken = countFor(slot.id)
    if (taken >= slot.totalSlot) { setError('Maaf, slot ini sudah penuh.'); return }
    setSubmitting(true)
    setError('')
    try {
      const payload: Omit<SukarelawanPendaftaran, 'id'> = {
        slotId: slot.id,
        name: form.name.trim(),
        phone: form.phone.trim(),
        saizBaju: form.saizBaju,
        createdAt: Timestamp.now(),
      }
      const id = await addVolunteerRegistration(payload)
      setRegistrations(prev => [...prev, { id, ...payload }])
      setOpenSlotId(null)
      setSuccessSlotId(slot.id)
    } catch {
      setError('Ralat berlaku. Sila cuba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const now = Date.now()

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
        </div>
        <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Khidmat Komuniti</div>
        <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
          Jadi<br />
          <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>Sukarelawan.</span>
        </h1>
        <p className="fade-up" style={{ marginTop: 24, fontSize: 15, opacity: 0.8, maxWidth: 480, lineHeight: 1.7, animationDelay: '0.3s' }}>
          Sertai kami dalam program dan aktiviti masjid. Setiap sumbangan tenaga anda amat dihargai.
        </p>
      </section>

      {/* ── SLOTS ── */}
      <section style={{ maxWidth: 860, margin: '0 auto', padding: '72px 56px 80px' }}>
        <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 12 }}>Peluang Sukarelawan</div>
        <GeoDivider width={60} color="var(--c-teal)" opacity={0.35} />

        {loading ? (
          <p style={{ marginTop: 40, color: 'var(--c-ink-2)', fontSize: 14 }}>Memuatkan…</p>
        ) : slots.length === 0 ? (
          <div style={{ marginTop: 48, textAlign: 'center', padding: '56px 32px', border: '1px dashed var(--c-line)', borderRadius: 4 }}>
            <p style={{ fontSize: 15, color: 'var(--c-ink-2)' }}>Tiada slot sukarelawan dibuka buat masa ini.</p>
            <p style={{ fontSize: 13, color: 'var(--c-muted)', marginTop: 8 }}>Semak semula dari masa ke semasa.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 40 }}>
            {slots.map(slot => {
              const taken = countFor(slot.id)
              const remaining = slot.totalSlot - taken
              const full = remaining <= 0
              const pct = Math.min((taken / slot.totalSlot) * 100, 100)
              const deadlinePassed = slot.deadline ? slot.deadline.toMillis() < now : false
              const isOpen = openSlotId === slot.id
              const isSuccess = successSlotId === slot.id

              return (
                <div key={slot.id} style={{ border: '1px solid var(--c-line)', borderRadius: 4, overflow: 'hidden', background: '#fff' }}>
                  <div style={{ padding: '28px 32px' }}>
                    {/* Title row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                      <div>
                        <h2 style={{ fontSize: 20, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)', margin: 0 }}>{slot.title}</h2>
                        <p style={{ fontSize: 13, color: 'var(--c-ink-2)', marginTop: 6, lineHeight: 1.6 }}>{slot.description}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                        <span style={{
                          padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                          background: full || deadlinePassed ? '#f3f4f6' : '#dcfce7',
                          color: full || deadlinePassed ? '#6b7280' : '#15803d',
                        }}>
                          {full ? 'PENUH' : deadlinePassed ? 'DITUTUP' : `${remaining} SLOT LAGI`}
                        </span>
                      </div>
                    </div>

                    {/* Meta */}
                    <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
                      <Meta icon="📅" label={`Tarikh: ${fmt(slot.date)}`} />
                      {slot.deadline && <Meta icon="⏰" label={`Tutup daftar: ${fmt(slot.deadline)}`} />}
                      <Meta icon="👥" label={`${taken} / ${slot.totalSlot} sukarelawan`} />
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginTop: 16, height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: full ? '#6b7280' : 'var(--c-teal)', borderRadius: 3, transition: 'width 0.4s' }} />
                    </div>

                    {/* CTA */}
                    {isSuccess ? (
                      <div style={{ marginTop: 20, padding: '12px 16px', background: '#dcfce7', border: '1px solid #86efac', borderRadius: 4, fontSize: 13, color: '#15803d', fontWeight: 500 }}>
                        Pendaftaran anda berjaya! Pihak masjid akan menghubungi anda. Terima kasih.
                      </div>
                    ) : !isOpen ? (
                      <button
                        onClick={() => !full && !deadlinePassed && openForm(slot.id)}
                        disabled={full || deadlinePassed}
                        style={{
                          marginTop: 20, padding: '10px 24px', fontSize: 13, fontWeight: 600,
                          border: 'none', borderRadius: 4, cursor: full || deadlinePassed ? 'not-allowed' : 'pointer',
                          background: full || deadlinePassed ? '#e5e7eb' : 'var(--c-teal)',
                          color: full || deadlinePassed ? '#9ca3af' : 'var(--c-cream)',
                        }}
                      >
                        {full ? 'Slot Penuh' : deadlinePassed ? 'Pendaftaran Ditutup' : 'Daftar Sekarang'}
                      </button>
                    ) : null}
                  </div>

                  {/* ── Registration form ── */}
                  {isOpen && (
                    <div style={{ borderTop: '1px solid var(--c-line)', background: 'var(--c-cream)', padding: '24px 32px' }}>
                      <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-teal-dk)', marginBottom: 16 }}>Borang Pendaftaran</h3>
                      <form onSubmit={e => handleSubmit(e, slot)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                          <FormField label="Nama Penuh *">
                            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} style={inp} placeholder="Ahmad bin Ali" required />
                          </FormField>
                          <FormField label="No. Telefon *">
                            <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} style={inp} placeholder="0123456789" required />
                          </FormField>
                        </div>
                        <FormField label="Saiz Baju T-Shirt *">
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {SAIZ_BAJU.map(s => (
                              <button
                                key={s} type="button"
                                onClick={() => setForm(p => ({ ...p, saizBaju: s }))}
                                style={{
                                  padding: '7px 14px', fontSize: 13, fontWeight: 600, borderRadius: 4, cursor: 'pointer',
                                  border: form.saizBaju === s ? '2px solid var(--c-teal)' : '1px solid #d1d5db',
                                  background: form.saizBaju === s ? 'var(--c-teal)' : '#fff',
                                  color: form.saizBaju === s ? 'var(--c-cream)' : '#374151',
                                  transition: 'all 0.15s',
                                }}
                              >{s}</button>
                            ))}
                          </div>
                        </FormField>
                        {error && (
                          <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, fontSize: 13, color: '#b91c1c' }}>{error}</div>
                        )}
                        <div style={{ display: 'flex', gap: 10 }}>
                          <button type="submit" disabled={submitting} style={{ padding: '10px 24px', background: 'var(--c-teal)', color: 'var(--c-cream)', border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
                            {submitting ? 'Menghantar…' : 'Hantar Pendaftaran'}
                          </button>
                          <button type="button" onClick={closeForm} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--c-line)', borderRadius: 4, fontSize: 13, color: 'var(--c-ink-2)', cursor: 'pointer' }}>
                            Batal
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function Meta({ icon, label }: { icon: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--c-ink-2)' }}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', letterSpacing: '0.08em', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  )
}

const inp: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 14,
  border: '1px solid #d1d5db', borderRadius: 6,
  background: '#fff', color: '#111827', boxSizing: 'border-box',
}
