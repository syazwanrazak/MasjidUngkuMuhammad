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
import { getVendorByUid, addVendor, updateVendor } from '@/lib/firebase/firestore'
import type { VendorKatering } from '@/types'
import { Timestamp } from 'firebase/firestore'

export function useVendorAuth() {
  const [user, setUser]       = useState<User | null>(null)
  const [vendor, setVendor]   = useState<VendorKatering | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const v = await getVendorByUid(u.uid)
        setVendor(v)
      } else {
        setVendor(null)
      }
      setLoading(false)
    })
  }, [])

  async function login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const v = await getVendorByUid(cred.user.uid)
    if (!v) {
      await signOut(auth)
      throw new Error('Akaun vendor tidak dijumpai. Sila hubungi pihak masjid.')
    }
    setVendor(v)
    return cred
  }

  async function register(
    email: string,
    password: string,
    profile: Pick<VendorKatering, 'nama' | 'deskripsi' | 'telefon' | 'whatsapp' | 'minPax' | 'maxPax' | 'halalCert'>,
  ) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    const data: Omit<VendorKatering, 'id'> = {
      ...profile,
      email,
      uid: cred.user.uid,
      menu: [],
      status: 'pending',
      komisyon: 10,   // default 10% — admin can adjust
      createdAt: Timestamp.now(),
    }
    const id = await addVendor(data)
    setVendor({ id, ...data })
    return cred
  }

  async function refreshVendor() {
    if (!user) return
    const v = await getVendorByUid(user.uid)
    setVendor(v)
  }

  async function updateVendorProfile(data: Partial<Omit<VendorKatering, 'id' | 'uid' | 'createdAt' | 'status' | 'komisyon'>>) {
    if (!vendor) return
    await updateVendor(vendor.id, data)
    setVendor(prev => prev ? { ...prev, ...data } : prev)
  }

  async function logout() {
    await signOut(auth)
    setVendor(null)
  }

  return { user, vendor, loading, login, register, logout, refreshVendor, updateVendorProfile }
}
