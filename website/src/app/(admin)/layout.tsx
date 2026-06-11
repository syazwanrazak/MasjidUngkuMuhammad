'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { useAuth } from '@/hooks/useAuth'

const STORAGE_KEY = 'admin-sidebar-collapsed'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Persist collapsed state across page navigations / refreshes
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'true') setSidebarCollapsed(true)
    setHydrated(true)
  }, [])

  function handleToggle() {
    setSidebarCollapsed(prev => {
      const next = !prev
      localStorage.setItem(STORAGE_KEY, String(next))
      return next
    })
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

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

  if (!user) return null

  const sidebarWidth = hydrated && sidebarCollapsed ? 64 : 240

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f2f4f6', fontFamily: "'Sora', sans-serif" }}>
      <AdminSidebar collapsed={hydrated ? sidebarCollapsed : false} onToggle={handleToggle} />
      <main
        className="admin-main"
        style={{
          flex: 1,
          marginLeft: sidebarWidth,
          minHeight: '100vh',
          overflowY: 'auto',
          fontFamily: "'Sora', sans-serif",
          transition: 'margin-left 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Centered content wrapper — caps width on ultra-wide screens */}
        <div className="admin-content" style={{
          width: '100%',
          maxWidth: 1280,
          margin: '0 auto',
          padding: '40px 36px 48px',
          flex: 1,
          boxSizing: 'border-box',
        }}>
          {children}
        </div>
      </main>
    </div>
  )
}
