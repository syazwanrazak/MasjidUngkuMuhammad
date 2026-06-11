'use client'
import { useState, useEffect } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { auth, adminAuthEmail } from '@/lib/firebase/config'
import { getAdmin } from '@/lib/firebase/firestore'
import type { Admin } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      try {
        if (u) {
          const a = await getAdmin(u.uid)
          setAdmin(a)
        } else {
          setAdmin(null)
        }
      } finally {
        setLoading(false)
      }
    })
  }, [])

  async function login(username: string, password: string) {
    // Derive internal email from username — users never see this format
    return signInWithEmailAndPassword(auth, adminAuthEmail(username), password)
  }

  async function logout() {
    return signOut(auth)
  }

  return { user, admin, loading, login, logout }
}
