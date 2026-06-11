'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { KariahNav } from '@/components/kariah/KariahNav'
import { useKariahAuth } from '@/hooks/useKariahAuth'

export default function KariahLayout({ children }: { children: React.ReactNode }) {
  const { user, kariah, loading } = useKariahAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.push('/kariah/login')
  }, [user, loading, router])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--c-teal-dk)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 36, height: 36, borderRadius: 18, border: '2px solid rgba(245,239,227,0.3)', borderTopColor: 'var(--c-brass-lt)', animation: 'slow-rotate 0.8s linear infinite' }} />
      </div>
    )
  }

  if (!user || !kariah) return null

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', fontFamily: "'Sora', sans-serif" }}>
      <KariahNav />
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '36px 24px' }}>
        {children}
      </main>
    </div>
  )
}
