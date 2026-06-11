import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--c-teal-dk)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Sora', sans-serif", padding: '40px 24px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 64, marginBottom: 8, opacity: 0.4 }}>٤٠٤</div>
      <h1 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 'clamp(36px, 6vw, 64px)',
        fontWeight: 500, color: 'var(--c-cream)',
        margin: '0 0 12px',
      }}>
        Halaman Tidak Dijumpai
      </h1>
      <p style={{ fontSize: 15, color: 'rgba(245,239,227,0.6)', maxWidth: 380, lineHeight: 1.7, margin: '0 0 36px' }}>
        Maaf, halaman yang anda cari tidak wujud atau telah dipindahkan.
      </p>
      <Link href="/" style={{
        padding: '12px 28px', background: 'var(--c-brass)',
        color: 'var(--c-cream)', borderRadius: 999,
        textDecoration: 'none', fontSize: 14, fontWeight: 600,
      }}>
        ← Kembali ke Laman Utama
      </Link>
    </div>
  )
}
