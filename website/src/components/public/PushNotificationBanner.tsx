'use client'
import { usePushNotification } from '@/hooks/usePushNotification'

// Animated bell SVG
function BellIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="52" height="52" viewBox="0 0 52 52" fill="none"
      style={{
        filter: active
          ? 'drop-shadow(0 0 18px rgba(184,148,85,0.9))'
          : 'drop-shadow(0 0 10px rgba(184,148,85,0.4))',
        transition: 'filter 0.6s ease',
      }}
    >
      {/* Bell body */}
      <path
        d="M26 6C26 6 14 12 14 26v10l-4 4h32l-4-4V26C38 12 26 6 26 6Z"
        fill={active ? '#B89455' : 'rgba(184,148,85,0.8)'}
        stroke="#d4b97a" strokeWidth="1.2"
      />
      {/* Bell bottom */}
      <path
        d="M22 40a4 4 0 0 0 8 0"
        fill={active ? '#B89455' : 'rgba(184,148,85,0.8)'}
        stroke="#d4b97a" strokeWidth="1.2"
      />
      {/* Clapper dot */}
      <circle cx="26" cy="26" r="2" fill="#F5EFE3" opacity="0.7" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none"
      style={{ filter: 'drop-shadow(0 0 18px rgba(184,148,85,0.7))' }}>
      <circle cx="26" cy="26" r="22" fill="#B89455" opacity="0.2" />
      <circle cx="26" cy="26" r="16" fill="#B89455" opacity="0.3" />
      <path d="M17 26l7 7 12-14" stroke="#d4b97a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PushNotificationBanner() {
  const { status, subscribe, unsubscribe } = usePushNotification()

  // Don't render if already dismissed or unsupported
  if (status === 'unsupported') return null

  const isGranted = status === 'granted'
  const isDenied  = status === 'denied'
  const isLoading = status === 'loading'

  return (
    <section style={{
      position: 'relative',
      background: 'linear-gradient(135deg, var(--c-teal-dk) 0%, #0d2820 50%, var(--c-teal-dk) 100%)',
      padding: 'clamp(52px, 7vw, 84px) clamp(20px, 4vw, 56px)',
      overflow: 'hidden',
      textAlign: 'center',
      borderBottom: '1px solid rgba(184,148,85,0.15)',
    }}>

      {/* ── Background geometric rings ── */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {[380, 520, 680].map((size, i) => (
          <div key={size} style={{
            position: 'absolute',
            width: size, height: size,
            borderRadius: '50%',
            border: `1px solid rgba(184,148,85,${0.08 - i * 0.02})`,
            animation: `slow-rotate ${28 + i * 8}s linear infinite ${i % 2 ? 'reverse' : ''}`,
          }} />
        ))}
        {/* Subtle star pattern top-right */}
        <div style={{
          position: 'absolute', top: -60, right: -60, opacity: 0.06,
          width: 340, height: 340,
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cpolygon points='40,5 48,28 72,28 53,43 60,67 40,52 20,67 27,43 8,28 32,28' fill='%23B89455'/%3E%3C/svg%3E")`,
          backgroundSize: '80px 80px',
        }} />
      </div>

      {/* ── Content ── */}
      <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto' }}>

        {/* Icon with pulsing ring */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', marginBottom: 28,
        }}>
          {/* Outer pulse ring */}
          {!isGranted && !isDenied && (
            <div style={{
              position: 'absolute',
              width: 96, height: 96, borderRadius: '50%',
              border: '2px solid rgba(184,148,85,0.4)',
              animation: 'pulse-ring 2.4s ease-out infinite',
            }} />
          )}
          {/* Inner circle background */}
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'rgba(184,148,85,0.12)',
            border: '1px solid rgba(184,148,85,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: !isGranted && !isDenied ? 'bell-sway 3s ease-in-out infinite' : 'none',
          }}>
            {isGranted ? <CheckIcon /> : <BellIcon active={!isDenied} />}
          </div>
        </div>

        {/* Eyebrow */}
        <div className="eyebrow" style={{ color: 'var(--c-brass-lt)', marginBottom: 14 }}>
          {isGranted ? 'Notifikasi Aktif ✓' : 'Pemberitahuan Masjid'}
        </div>

        {/* Headline */}
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(28px, 4vw, 48px)',
          color: 'var(--c-cream)',
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          marginBottom: 16,
        }}>
          {isGranted
            ? <>Anda akan sentiasa<br /><span style={{ color: 'var(--c-brass-lt)', fontStyle: 'italic' }}>dikemas kini.</span></>
            : isDenied
            ? <>Notifikasi<br /><span style={{ color: 'rgba(245,239,227,0.5)', fontStyle: 'italic' }}>disekat oleh pelayar.</span></>
            : <>Jangan ketinggalan<br /><span style={{ color: 'var(--c-brass-lt)', fontStyle: 'italic' }}>berita masjid.</span></>
          }
        </h2>

        {/* Description */}
        <p style={{
          color: 'rgba(245,239,227,0.65)',
          fontSize: 'clamp(14px, 1.6vw, 16px)',
          lineHeight: 1.65,
          marginBottom: 36,
          maxWidth: 420,
          margin: '0 auto 36px',
        }}>
          {isGranted
            ? 'Program terbaru, pengumuman penting & notis jenazah akan sampai terus ke peranti ini tanpa perlu buka laman web.'
            : isDenied
            ? 'Pergi ke tetapan pelayar anda → benarkan notifikasi untuk laman ini, kemudian muat semula halaman.'
            : 'Program terbaru, pengumuman penting & notis jenazah — terus ke peranti anda tanpa perlu buka laman ini.'
          }
        </p>

        {/* CTA Button */}
        {!isDenied && (
          <div style={{ marginBottom: 20 }}>
            {isGranted ? (
              <button
                onClick={unsubscribe}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(245,239,227,0.25)',
                  color: 'rgba(245,239,227,0.5)',
                  padding: '12px 24px',
                  borderRadius: 999,
                  fontSize: 13,
                  cursor: 'pointer',
                  fontFamily: 'var(--f-body)',
                  transition: 'all 0.25s ease',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget
                  el.style.borderColor = 'rgba(245,239,227,0.4)'
                  el.style.color = 'rgba(245,239,227,0.7)'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget
                  el.style.borderColor = 'rgba(245,239,227,0.25)'
                  el.style.color = 'rgba(245,239,227,0.5)'
                }}
              >
                Nyahaktifkan notifikasi
              </button>
            ) : (
              <button
                onClick={subscribe}
                disabled={isLoading}
                className="btn-masjid"
                style={{
                  background: isLoading
                    ? 'rgba(184,148,85,0.6)'
                    : 'var(--c-brass)',
                  color: 'var(--c-cream)',
                  padding: '18px 36px',
                  fontSize: 16,
                  fontWeight: 600,
                  letterSpacing: '0.01em',
                  cursor: isLoading ? 'default' : 'pointer',
                  border: 'none',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: isLoading
                    ? 'none'
                    : '0 0 0 0 rgba(184,148,85,0.6), 0 8px 32px rgba(184,148,85,0.35)',
                  animation: isLoading ? 'none' : 'cta-pulse 2.8s ease-in-out infinite',
                  transition: 'all 0.3s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                {/* Shimmer overlay */}
                {!isLoading && (
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.15) 50%, transparent 65%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 2.4s ease-in-out infinite',
                  }} />
                )}
                {/* Bell icon inside button */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {isLoading ? (
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" style={{ animation: 'slow-rotate 1s linear infinite', transformOrigin: 'center' }} />
                  ) : (
                    <>
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </>
                  )}
                </svg>
                <span style={{ position: 'relative' }}>
                  {isLoading ? 'Sedang diaktifkan…' : 'Aktifkan Notifikasi — Percuma'}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Trust line */}
        {!isGranted && !isDenied && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 16, flexWrap: 'wrap',
          }}>
            {['Percuma', 'Tanpa apl', 'Boleh dibatalkan'].map((t, i) => (
              <span key={t} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: 12, color: 'rgba(245,239,227,0.4)',
                letterSpacing: '0.04em',
              }}>
                {i > 0 && <span style={{ opacity: 0.3 }}>·</span>}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="rgba(184,148,85,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </span>
            ))}
          </div>
        )}

        {/* iOS hint */}
        {status === 'idle' && typeof window !== 'undefined' && /iphone|ipad/i.test(navigator.userAgent) && (
          <p style={{
            marginTop: 18,
            fontSize: 12, color: 'rgba(245,239,227,0.35)',
            lineHeight: 1.5,
          }}>
            💡 Pengguna iPhone/iPad: Tambah laman ini ke Skrin Utama dahulu untuk aktifkan notifikasi.
          </p>
        )}
      </div>

      {/* ── CSS-in-JS animations (injected once) ── */}
      <style>{`
        @keyframes pulse-ring {
          0%   { transform: scale(0.9); opacity: 0.8; }
          70%  { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes bell-sway {
          0%, 100% { transform: rotate(-6deg); }
          50%       { transform: rotate( 6deg); }
        }
        @keyframes cta-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(184,148,85,0.5), 0 8px 32px rgba(184,148,85,0.30); }
          50%       { box-shadow: 0 0 0 10px rgba(184,148,85,0),  0 8px 40px rgba(184,148,85,0.50); }
        }
      `}</style>
    </section>
  )
}
