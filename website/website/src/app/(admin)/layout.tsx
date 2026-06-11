'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { useAuth } from '@/hooks/useAuth'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, admin, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Redirect if not logged in OR logged in but not an admin (e.g. kariah/vendor user)
    if (!loading && (!user || !admin)) {
      router.push('/auth/login')
    }
  }, [user, admin, loading, router])

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'var(--c-teal-dk)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 20,
          border: '2px solid rgba(245,239,227,0.3)',
          borderTopColor: 'var(--c-brass-lt)',
          animation: 'slow-rotate 0.8s linear infinite',
        }} />
      </div>
    )
  }

  if (!user || !admin) return null

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f5f5', fontFamily: "'Sora', sans-serif" }}>
      <AdminSidebar />
      <main style={{ flex: 1, marginLeft: 240, minHeight: '100vh', padding: '32px', overflowY: 'auto', fontFamily: "'Sora', sans-serif" }}>
        {children}
      </main>
    </div>
  )
}
