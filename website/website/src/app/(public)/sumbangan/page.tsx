'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { MorphStar } from '@/components/patterns/MorphStar'
import { getSettings, getActiveKeperluan } from '@/lib/firebase/firestore'
import type { SiteSettings, SumbanganItem } from '@/types'

const DEFAULT_INFO = 'Sumbangan anda amat bermakna untuk kelangsungan operasi masjid, program pendidikan, dan bantuan kepada mereka yang memerlukan. Setiap ringgit yang disumbangkan akan diuruskan dengan amanah dan telus.'

export default function SumbanganPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [keperluan, setKeperluan] = useState<SumbanganItem[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {})
    getActiveKeperluan().then(setKeperluan).catch(() => {})
  }, [])

  const info = settings?.donationInfo ?? DEFAULT_INFO
  const qrUrl = settings?.donationQrUrl

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HERO ── */}
      <section style={{
        position: 'relative', background: 'var(--c-teal-dk)',
        color: 'var(--c-cream)', padding: '120px 56px 80px', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
          <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
        </div>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 64, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Sadaqah · Zakat · Wakaf</div>
            <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
              Setiap ringgit,<br />
              <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>satu pahala.</span>
            </h1>
            <p className="fade-up" style={{ marginTop: 24, fontSize: 17, maxWidth: 500, opacity: 0.8, lineHeight: 1.6, animationDelay: '0.4s' }}>
              {info}
            </p>
          </div>
          {qrUrl && (
            <div className="fade-up" style={{ animationDelay: '0.5s', flexShrink: 0, textAlign: 'center' }}>
              <div style={{ display: 'inline-block', padding: '14px 16px', background: 'var(--c-cream)', borderRadius: 16, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', border: '1px solid rgba(245,239,227,0.2)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-teal-dk)', marginBottom: 10, letterSpacing: '0.06em', textAlign: 'center' }}>Masjid Al-Itisam</div>
                <div style={{ height: 1, background: 'var(--c-sand-dk)', marginBottom: 12 }} />
                <img src={qrUrl} alt="QR Kod Sumbangan" style={{ width: 220, height: 220, objectFit: 'contain', display: 'block' }} />
              </div>
              <div style={{ marginTop: 12, fontSize: 12, opacity: 0.7, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Imbas untuk sumbang</div>
            </div>
          )}
        </div>
      </section>

      {/* ── QURAN VERSE ── */}
      <section style={{ background: 'var(--c-sand)', padding: '80px 56px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', opacity: 0.12 }}>
          <MorphStar size={480} color="var(--c-teal)" duration={20} />
        </div>
        <div style={{ position: 'relative', maxWidth: 680, margin: '0 auto' }}>
          <div className="arabic" style={{ fontSize: 42, color: 'var(--c-teal-dk)', lineHeight: 1.5, direction: 'rtl' }}>
            مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ
          </div>
          <GeoDivider width={80} color="var(--c-teal)" opacity={0.4} />
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontStyle: 'italic', color: 'var(--c-teal-dk)', marginTop: 20, lineHeight: 1.4 }}>
            &ldquo;Perumpamaan orang yang membelanjakan hartanya di jalan Allah ialah seperti sebiji benih yang menumbuhkan tujuh tangkai...&rdquo;
          </div>
          <div style={{ fontSize: 11, color: 'var(--c-teal)', marginTop: 20, letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.7 }}>
            — Al-Baqarah 2:261
          </div>
        </div>
      </section>

      {/* ── KEPERLUAN MASJID ── */}
      {keperluan.length > 0 && (
        <section style={{ background: 'var(--c-cream)', padding: '72px 56px', borderTop: '1px solid var(--c-line)' }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 14, textAlign: 'center' }}>Keperluan Masjid</div>
            <h2 style={{ fontSize: 'clamp(24px, 3vw, 38px)', textAlign: 'center', marginBottom: 48 }}>
              Bantu kami capai sasaran ini
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
              {keperluan.map(item => {
                const pct = item.targetAmount > 0
                  ? Math.min((item.collectedAmount / item.targetAmount) * 100, 100)
                  : 0
                const done = pct >= 100
                return (
                  <div key={item.id} style={{
                    background: 'var(--c-cream-2)', border: '1.5px solid var(--c-sand-dk)',
                    borderRadius: 10, padding: '24px 24px 20px',
                    boxShadow: '0 2px 12px rgba(26,31,28,0.06)',
                  }}>
                    {done && (
                      <div style={{
                        display: 'inline-block', marginBottom: 10, padding: '3px 10px',
                        background: '#dcfce7', color: '#15803d',
                        fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                        textTransform: 'uppercase', borderRadius: 999,
                      }}>
                        Tercapai
                      </div>
                    )}
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--c-ink)', marginBottom: 6, lineHeight: 1.3 }}>
                      {item.title}
                    </h3>
                    {item.description && (
                      <p style={{
                        fontSize: 13, color: 'var(--c-muted)', marginBottom: 16, lineHeight: 1.5,
                        whiteSpace: 'pre-wrap',
                      }}>
                        {item.description}
                      </p>
                    )}
                    {/* Progress bar */}
                    <div style={{ height: 8, background: 'var(--c-sand-dk)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: done ? '#16a34a' : 'var(--c-teal)',
                        borderRadius: 4, transition: 'width 0.6s ease',
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div>
                        <span style={{ fontSize: 18, fontWeight: 700, color: done ? '#16a34a' : 'var(--c-teal-dk)', fontVariantNumeric: 'tabular-nums' }}>
                          RM {item.collectedAmount.toLocaleString()}
                        </span>
                        <span style={{ fontSize: 13, color: 'var(--c-muted)', marginLeft: 4 }}>
                          / RM {item.targetAmount.toLocaleString()}
                        </span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-muted)' }}>
                        {Math.round(pct)}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── BANK INFO ── */}
      <section style={{ background: 'var(--c-cream-2)', padding: '60px 56px', borderTop: '1px solid var(--c-line)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 14 }}>Maklumat Akaun</div>
          <h2 style={{ fontSize: 'clamp(24px, 3vw, 36px)', marginBottom: 36 }}>Pindahan bank</h2>
          <div style={{ background: 'var(--c-cream)', border: '1px solid var(--c-line)', borderRadius: 2, padding: '32px', textAlign: 'left' }}>
            {[
              { label: 'Nama Akaun', value: 'Masjid Al-Itisam' },
              { label: 'Bank', value: 'Maybank Berhad' },
              { label: 'No. Akaun', value: '5123 4567 8901' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--c-line)' }}>
                <span style={{ fontSize: 12, color: 'var(--c-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{row.label}</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-ink)', fontVariantNumeric: 'tabular-nums' }}>{row.value}</span>
              </div>
            ))}
            <button
              onClick={() => handleCopy('5123 4567 8901')}
              style={{
                marginTop: 24, width: '100%', padding: '13px', border: '1px solid var(--c-teal)',
                background: copied ? 'var(--c-teal)' : 'transparent',
                color: copied ? 'var(--c-cream)' : 'var(--c-teal)',
                borderRadius: 2, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {copied ? '✓ Disalin!' : 'Salin Nombor Akaun'}
            </button>
          </div>
          <p style={{ marginTop: 20, fontSize: 12, color: 'var(--c-muted)', lineHeight: 1.6 }}>
            Sila simpan bukti pembayaran dan hubungi kami jika memerlukan resit rasmi.
          </p>

        </div>
      </section>
    </div>
  )
}
