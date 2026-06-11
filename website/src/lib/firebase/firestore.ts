import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  setDoc,
  increment,
} from 'firebase/firestore'
import { db } from './config'
import type { Announcement, MasjidEvent, GalleryItem, SiteSettings, Admin, SumbanganItem, Jenazah, SukarelawanSlot, SukarelawanPendaftaran, Aduan, AduanStatus, Kariah, KhairatKematian, Khutbah } from '@/types'

// ── Announcements ────────────────────────────────────────────
export async function getPublishedAnnouncements(): Promise<Announcement[]> {
  const snap = await getDocs(collection(db, 'announcements'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Announcement))
  // Pinned first, then upcoming (soonest first), then past (most recent first)
  const now = Date.now()
  return items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    const aMs = a.scheduledAt.toMillis()
    const bMs = b.scheduledAt.toMillis()
    const aFuture = aMs >= now
    const bFuture = bMs >= now
    if (aFuture && bFuture) return aMs - bMs   // upcoming: soonest first
    if (!aFuture && !bFuture) return bMs - aMs  // past: most recent first
    return aFuture ? -1 : 1                      // upcoming before past
  })
}

export async function getAllAnnouncements(): Promise<Announcement[]> {
  const snap = await getDocs(collection(db, 'announcements'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Announcement))
  return items.sort((a, b) => b.scheduledAt.toMillis() - a.scheduledAt.toMillis())
}

export async function addAnnouncement(data: Omit<Announcement, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'announcements'), data)
  return ref.id
}

export async function updateAnnouncement(id: string, data: Partial<Announcement>): Promise<void> {
  await updateDoc(doc(db, 'announcements', id), data)
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await deleteDoc(doc(db, 'announcements', id))
}

// ── Events ───────────────────────────────────────────────────
export async function getUpcomingEvents(): Promise<MasjidEvent[]> {
  const now = Timestamp.now()
  const q = query(collection(db, 'events'), where('date', '>=', now))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as MasjidEvent))
  return items
    .filter(e => !e.archived)
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function getArchivedEvents(): Promise<MasjidEvent[]> {
  const q = query(collection(db, 'events'), where('archived', '==', true))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as MasjidEvent))
  return items.sort((a, b) => b.date.toMillis() - a.date.toMillis())
}

export async function getPrograms(): Promise<MasjidEvent[]> {
  const snap = await getDocs(collection(db, 'events'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as MasjidEvent))
  const now = Date.now()
  const upcoming = items.filter(e => !e.archived && e.date.toMillis() >= now)
    .sort((a, b) => a.date.toMillis() - b.date.toMillis())
  const past = items.filter(e => !e.archived && e.date.toMillis() < now)
    .sort((a, b) => b.date.toMillis() - a.date.toMillis())
  return [...upcoming, ...past]
}

export async function getAllEvents(): Promise<MasjidEvent[]> {
  const snap = await getDocs(collection(db, 'events'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as MasjidEvent))
  return items.sort((a, b) => b.date.toMillis() - a.date.toMillis())
}

export async function getEvent(id: string): Promise<MasjidEvent | null> {
  const snap = await getDoc(doc(db, 'events', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as MasjidEvent
}

export async function addEvent(data: Omit<MasjidEvent, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'events'), data)
  return ref.id
}

export async function updateEvent(id: string, data: Partial<MasjidEvent>): Promise<void> {
  await updateDoc(doc(db, 'events', id), data)
}

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, 'events', id))
}

// ── Gallery ──────────────────────────────────────────────────
export async function getGallery(): Promise<GalleryItem[]> {
  const snap = await getDocs(collection(db, 'gallery'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as GalleryItem))
  return items.sort((a, b) => b.uploadedAt.toMillis() - a.uploadedAt.toMillis())
}

export async function addGalleryItem(data: Omit<GalleryItem, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'gallery'), data)
  return ref.id
}

export async function deleteGalleryItem(id: string): Promise<void> {
  await deleteDoc(doc(db, 'gallery', id))
}

// ── Settings ─────────────────────────────────────────────────
export async function getSettings(): Promise<SiteSettings | null> {
  const snap = await getDoc(doc(db, 'settings', 'main'))
  if (!snap.exists()) return null
  return snap.data() as SiteSettings
}

export async function updateSettings(data: Partial<SiteSettings>): Promise<void> {
  await setDoc(doc(db, 'settings', 'main'), data, { merge: true })
}

// ── Admins ───────────────────────────────────────────────────
export async function getAdmins(): Promise<Admin[]> {
  const snap = await getDocs(collection(db, 'admins'))
  return snap.docs.map(d => ({ uid: d.id, ...d.data() } as Admin))
}

export async function getAdmin(uid: string): Promise<Admin | null> {
  const snap = await getDoc(doc(db, 'admins', uid))
  if (!snap.exists()) return null
  return { uid: snap.id, ...snap.data() } as Admin
}

export async function setAdmin(uid: string, data: Omit<Admin, 'uid'>): Promise<void> {
  await setDoc(doc(db, 'admins', uid), data)
}

export async function deleteAdmin(uid: string): Promise<void> {
  await deleteDoc(doc(db, 'admins', uid))
}

// ── Site Traffic ─────────────────────────────────────────────
export async function getVisitorCount(): Promise<number> {
  const snap = await getDoc(doc(db, 'stats', 'traffic'))
  if (!snap.exists()) return 0
  return (snap.data().totalVisits as number) ?? 0
}

export async function recordVisit(): Promise<void> {
  await setDoc(doc(db, 'stats', 'traffic'), { totalVisits: increment(1) }, { merge: true })
}

// ── Keperluan Sumbangan ──────────────────────────────────────
export async function getKeperluan(): Promise<SumbanganItem[]> {
  const snap = await getDocs(collection(db, 'keperluan'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SumbanganItem))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function getActiveKeperluan(): Promise<SumbanganItem[]> {
  const q = query(collection(db, 'keperluan'), where('active', '==', true))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SumbanganItem))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function addKeperluan(data: Omit<SumbanganItem, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'keperluan'), data)
  return ref.id
}

export async function updateKeperluan(id: string, data: Partial<SumbanganItem>): Promise<void> {
  await updateDoc(doc(db, 'keperluan', id), data)
}

export async function deleteKeperluan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'keperluan', id))
}

// ── Jenazah ──────────────────────────────────────────────────
export async function getActiveJenazah(): Promise<Jenazah[]> {
  const snap = await getDocs(collection(db, 'jenazah'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Jenazah))
  const now = Date.now()
  return items
    .filter(j => j.expiresAt.toMillis() > now)
    .sort((a, b) => a.tarikhSolat.toMillis() - b.tarikhSolat.toMillis())
}

export async function getAllJenazah(): Promise<Jenazah[]> {
  const snap = await getDocs(collection(db, 'jenazah'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Jenazah))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function addJenazah(data: Omit<Jenazah, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'jenazah'), data)
  return ref.id
}

export async function updateJenazah(id: string, data: Partial<Jenazah>): Promise<void> {
  await updateDoc(doc(db, 'jenazah', id), data)
}

export async function deleteJenazah(id: string): Promise<void> {
  await deleteDoc(doc(db, 'jenazah', id))
}

// ── Sukarelawan Slots ─────────────────────────────────────────
export async function getActiveVolunteerSlots(): Promise<SukarelawanSlot[]> {
  const q = query(collection(db, 'sukarelawan_slot'), where('active', '==', true))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanSlot))
  return items.sort((a, b) => a.date.toMillis() - b.date.toMillis())
}

export async function getAllVolunteerSlots(): Promise<SukarelawanSlot[]> {
  const snap = await getDocs(collection(db, 'sukarelawan_slot'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanSlot))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function addVolunteerSlot(data: Omit<SukarelawanSlot, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'sukarelawan_slot'), data)
  return ref.id
}

export async function updateVolunteerSlot(id: string, data: Partial<SukarelawanSlot>): Promise<void> {
  await updateDoc(doc(db, 'sukarelawan_slot', id), data)
}

export async function deleteVolunteerSlot(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sukarelawan_slot', id))
}

// ── Sukarelawan Pendaftaran ───────────────────────────────────
export async function getVolunteerRegistrations(slotId: string): Promise<SukarelawanPendaftaran[]> {
  const q = query(collection(db, 'sukarelawan_daftar'), where('slotId', '==', slotId))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanPendaftaran))
  return items.sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
}

export async function getAllVolunteerRegistrations(): Promise<SukarelawanPendaftaran[]> {
  const snap = await getDocs(collection(db, 'sukarelawan_daftar'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanPendaftaran))
}

export async function addVolunteerRegistration(data: Omit<SukarelawanPendaftaran, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'sukarelawan_daftar'), data)
  return ref.id
}

export async function deleteVolunteerRegistration(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sukarelawan_daftar', id))
}

// ── Kariah (Members) ─────────────────────────────────────────
export async function getKariah(uid: string): Promise<Kariah | null> {
  const snap = await getDoc(doc(db, 'kariah', uid))
  if (!snap.exists()) return null
  return { uid: snap.id, ...snap.data() } as Kariah
}

export async function getAllKariah(): Promise<Kariah[]> {
  const snap = await getDocs(collection(db, 'kariah'))
  const items = snap.docs.map(d => ({ uid: d.id, ...d.data() } as Kariah))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function setKariah(uid: string, data: Omit<Kariah, 'uid'>): Promise<void> {
  await setDoc(doc(db, 'kariah', uid), data)
}

export async function updateKariah(uid: string, data: Partial<Kariah>): Promise<void> {
  await updateDoc(doc(db, 'kariah', uid), data)
}

export async function deleteKariah(uid: string): Promise<void> {
  await deleteDoc(doc(db, 'kariah', uid))
}

// ── Khairat Kematian ─────────────────────────────────────────
export async function getKhairat(kariahId: string): Promise<KhairatKematian | null> {
  const snap = await getDoc(doc(db, 'khairat_kematian', kariahId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as KhairatKematian
}

export async function getAllKhairat(): Promise<KhairatKematian[]> {
  const snap = await getDocs(collection(db, 'khairat_kematian'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as KhairatKematian))
  return items.sort((a, b) => a.tarikhTamat.toMillis() - b.tarikhTamat.toMillis())
}

export async function setKhairat(kariahId: string, data: Omit<KhairatKematian, 'id'>): Promise<void> {
  await setDoc(doc(db, 'khairat_kematian', kariahId), data)
}

export async function updateKhairat(kariahId: string, data: Partial<KhairatKematian>): Promise<void> {
  await updateDoc(doc(db, 'khairat_kematian', kariahId), data)
}

// ── Aduan & Cadangan ──────────────────────────────────────────
export async function addAduan(data: Omit<Aduan, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'aduan'), data)
  return ref.id
}

export async function getAllAduan(): Promise<Aduan[]> {
  const snap = await getDocs(collection(db, 'aduan'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Aduan))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function updateAduan(id: string, data: Partial<Aduan>): Promise<void> {
  await updateDoc(doc(db, 'aduan', id), data)
}

export async function deleteAduan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'aduan', id))
}

// ── Khutbah Jumaat ───────────────────────────────────────────
export async function getAllKhutbah(): Promise<Khutbah[]> {
  const snap = await getDocs(collection(db, 'khutbah'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Khutbah))
  return items.sort((a, b) => b.tarikh.toMillis() - a.tarikh.toMillis())
}

export async function addKhutbah(data: Omit<Khutbah, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'khutbah'), data)
  return ref.id
}

export async function updateKhutbah(id: string, data: Partial<Khutbah>): Promise<void> {
  await updateDoc(doc(db, 'khutbah', id), data)
}

export async function deleteKhutbah(id: string): Promise<void> {
  await deleteDoc(doc(db, 'khutbah', id))
}

// ── FCM Push Tokens ──────────────────────────────────────────
export async function saveFcmToken(token: string): Promise<void> {
  await setDoc(doc(db, 'fcm_tokens', token), {
    token,
    subscribedAt: Timestamp.now(),
    userAgent: typeof window !== 'undefined' ? navigator.userAgent.slice(0, 200) : '',
  })
}

export async function deleteFcmToken(token: string): Promise<void> {
  await deleteDoc(doc(db, 'fcm_tokens', token))
}

export async function getAllFcmTokens(): Promise<string[]> {
  const snap = await getDocs(collection(db, 'fcm_tokens'))
  return snap.docs.map(d => d.data().token as string).filter(Boolean)
}
