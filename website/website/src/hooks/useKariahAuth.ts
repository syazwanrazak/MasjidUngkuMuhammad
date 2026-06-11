'use client'
import { useState, useEffect } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { getKariah, setKariah } from '@/lib/firebase/firestore'
import type { Kariah } from '@/types'
import { Timestamp } from 'firebase/firestore'

export function useKariahAuth() {
  const [user, setUser]     = useState<User | null>(null)
  const [kariah, setKariahState] = useState<Kariah | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const k = await getKariah(u.uid)
        setKariahState(k)
      } else {
        setKariahState(null)
      }
      setLoading(false)
    })
  }, [])

  async function login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    // Verify this user is a kariah member (not just any Firebase user)
    const k = await getKariah(cred.user.uid)
    if (!k) {
      await signOut(auth)
      throw new Error('Akaun kariah tidak dijumpai.')
    }
    return cred
  }

  async function register(
    email: string,
    password: string,
    profile: Omit<Kariah, 'uid' | 'email' | 'createdAt'>,
  ) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    const data: Omit<Kariah, 'uid'> = {
      ...profile,
      email,
      createdAt: Timestamp.now(),
    }
    await setKariah(cred.user.uid, data)
    setKariahState({ uid: cred.user.uid, ...data })
    return cred
  }

  async function logout() {
    await signOut(auth)
  }

  return { user, kariah, loading, login, register, logout }
}
