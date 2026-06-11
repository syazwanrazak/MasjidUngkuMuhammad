'use client'
import { useState, useEffect } from 'react'
import { TopNav } from '@/components/public/TopNav'
import { StarKhatam } from '@/components/patterns/StarKhatam'
import { GeoDivider } from '@/components/patterns/GeoDivider'
import { HeroGeo } from '@/components/patterns/HeroGeo'
import { getSettings } from '@/lib/firebase/firestore'
import type { SiteSettings, CommitteeMember } from '@/types'

const DEFAULT_ABOUT = 'Masjid Jamek Ungku Muhammad Skudai Kiri adalah masjid komuniti yang berkhidmat untuk penduduk kawasan Skudai Kiri dan sekitarnya. Kami komited untuk menyediakan ruang ibadah yang selesa, program ilmiah yang bermanfaat, dan komuniti yang mesra untuk semua lapisan masyarakat.'

const DEFAULT_COMMITTEE: CommitteeMember[] = [
  { name: 'Ustaz Muhammad Nazmi', role: 'Imam Masjid', phone: '018-207 9744' },
  { name: 'En. Ab Karim', role: 'Naib Pengerusi', phone: '019-831 7484' },
  { name: 'En. Hasan Azhari', role: 'Setiausaha', phone: '019-788 5245' },
]

export default function TentangPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {})
  }, [])

  const about = settings?.about ?? DEFAULT_ABOUT
  const committee = settings?.committee?.length ? settings.committee : DEFAULT_COMMITTEE

  return (
    <div style={{ width: '100%', background: 'var(--c-cream)', minHeight: '100vh' }}>
      <TopNav />

      {/* ── HEADER ── */}
      <section className="pg-hero" style={{
        background: settings?.aboutHeaderImageUrl
          ? `linear-gradient(rgba(15,35,38,0.70), rgba(15,35,38,0.80)), url(${settings.aboutHeaderImageUrl}) center/cover no-repeat`
          : 'var(--c-teal-dk)',
      }}>
        {!settings?.aboutHeaderImageUrl && (
          <div style={{ position: 'absolute', top: -60, right: -60, opacity: 0.2 }}>
            <HeroGeo size={400} color="rgba(184,148,85,0.4)" stroke={0.8} />
          </div>
        )}
        <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto' }}>
          <div className="eyebrow fade-up" style={{ color: 'var(--c-brass-lt)' }}>Mengenai Kami</div>
          <h1 className="fade-up" style={{ fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 1, marginTop: 18, animationDelay: '0.2s' }}>
            Rumah untuk<br />
            <span style={{ fontStyle: 'italic', color: 'var(--c-brass-lt)' }}>semua.</span>
          </h1>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="pg-body" style={{ maxWidth: 860, margin: '0 auto' }}>
        <div className="pg-2col">
          <div>
            <div className="eyebrow" style={{ color: 'var(--c-teal)' }}>Sejarah & Misi</div>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 40px)', marginTop: 16, lineHeight: 1.2 }}>
              Masjid Jamek Ungku Muhammad
            </h2>
            <p style={{ marginTop: 24, fontSize: 15, lineHeight: 1.8, color: 'var(--c-ink-2)' }}>
              {about}
            </p>
          </div>
          <div className="tentang-deco" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.15 }}>
            <StarKhatam size={280} color="var(--c-teal-dk)" />
          </div>
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="pg-body" style={{ background: 'var(--c-sand)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: 'var(--c-teal)' }}>Nilai Kami</div>
          <GeoDivider width={80} color="var(--c-teal)" opacity={0.4} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 32, marginTop: 40 }}>
            {[
              { arabic: 'الإتقان', malay: 'Itqan', desc: 'Melakukan setiap perkara dengan cemerlang dan penuh tanggungjawab' },
              { arabic: 'الوحدة', malay: 'Perpaduan', desc: 'Menyatukan komuniti tanpa mengira latar belakang' },
              { arabic: 'الرحمة', malay: 'Rahmah', desc: 'Kasih sayang dan belas ihsan dalam setiap interaksi' },
              { arabic: 'العلم', malay: 'Ilmu', desc: 'Menggalakkan pembelajaran berterusan sepanjang hayat' },
            ].map(v => (
              <div key={v.malay} style={{ textAlign: 'center' }}>
                <div className="arabic" style={{ fontSize: 36, color: 'var(--c-teal)', marginBottom: 10 }}>{v.arabic}</div>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 500, color: 'var(--c-teal-dk)' }}>{v.malay}</div>
                <p style={{ fontSize: 13, color: 'var(--c-ink-2)', lineHeight: 1.6, marginTop: 10 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMMITTEE ── */}
      <section className="pg-body" style={{ maxWidth: 860, margin: '0 auto' }}>
        <div className="eyebrow" style={{ color: 'var(--c-teal)', marginBottom: 14 }}>Jawatankuasa</div>
        <h2 style={{ fontSize: 'clamp(28px, 3vw, 40px)', marginBottom: 48, lineHeight: 1.2 }}>
          Imam & AJK
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 24 }}>
          {committee.map((m, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '32px 20px', border: '1px solid var(--c-line)', borderRadius: 2 }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, margin: '0 auto 16px', background: 'var(--c-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {m.imageUrl ? (
                  <img src={m.imageUrl} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: 24, color: 'var(--c-cream)', fontWeight: 500 }}>
                    {m.name.charAt(0)}
                  </span>
                )}
              </div>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 500, color: 'var(--c-ink)' }}>{m.name}</div>
              <div style={{ fontSize: 12, color: 'var(--c-teal)', marginTop: 6, fontWeight: 500 }}>{m.role}</div>
              {m.phone && (
                <a href={`tel:${m.phone}`} style={{ fontSize: 12, color: 'var(--c-ink-2)', marginTop: 6, textDecoration: 'none', display: 'inline-block' }}>
                  {m.phone}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
