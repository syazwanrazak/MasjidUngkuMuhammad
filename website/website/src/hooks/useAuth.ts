'use client'
import { useState, useEffect } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { getAdmin } from '@/lib/firebase/firestore'
import type { Admin } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const a = await getAdmin(u.uid)
        setAdmin(a)
      } else {
        setAdmin(null)
      }
      setLoading(false)
    })
  }, [])

  async function login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  async function logout() {
    return signOut(auth)
  }

  return { user, admin, loading, login, logout }
}
