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
} from 'firebase/firestore'
import { db } from './config'
import type { Announcement, MasjidEvent, GalleryItem, SiteSettings, Admin, SumbanganItem, Jenazah, SukarelawanSlot, SukarelawanPendaftaran, SewaanTempahan, Aduan, AduanStatus, Kariah, KhairatKematian, VendorKatering } from '@/types'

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
  const q = query(collection(db, 'sukarelawan'), where('active', '==', true))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanSlot))
  return items.sort((a, b) => a.date.toMillis() - b.date.toMillis())
}

export async function getAllVolunteerSlots(): Promise<SukarelawanSlot[]> {
  const snap = await getDocs(collection(db, 'sukarelawan'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanSlot))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function addVolunteerSlot(data: Omit<SukarelawanSlot, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'sukarelawan'), data)
  return ref.id
}

export async function updateVolunteerSlot(id: string, data: Partial<SukarelawanSlot>): Promise<void> {
  await updateDoc(doc(db, 'sukarelawan', id), data)
}

export async function deleteVolunteerSlot(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sukarelawan', id))
}

// ── Sukarelawan Pendaftaran ───────────────────────────────────
export async function getVolunteerRegistrations(slotId: string): Promise<SukarelawanPendaftaran[]> {
  const q = query(collection(db, 'sukarelawan_pendaftaran'), where('slotId', '==', slotId))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanPendaftaran))
  return items.sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
}

export async function getAllVolunteerRegistrations(): Promise<SukarelawanPendaftaran[]> {
  const snap = await getDocs(collection(db, 'sukarelawan_pendaftaran'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as SukarelawanPendaftaran))
}

export async function addVolunteerRegistration(data: Omit<SukarelawanPendaftaran, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'sukarelawan_pendaftaran'), data)
  return ref.id
}

export async function deleteVolunteerRegistration(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sukarelawan_pendaftaran', id))
}

// ── Sewaan Fasiliti ───────────────────────────────────────────
export async function getAllTempahan(): Promise<SewaanTempahan[]> {
  const snap = await getDocs(collection(db, 'sewaan_tempahan'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SewaanTempahan))
  return items.sort((a, b) => b.tarikh.toMillis() - a.tarikh.toMillis())
}

export async function getDisahkanTempahan(): Promise<SewaanTempahan[]> {
  const q = query(collection(db, 'sewaan_tempahan'), where('status', '==', 'disahkan'))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SewaanTempahan))
  return items.sort((a, b) => a.tarikh.toMillis() - b.tarikh.toMillis())
}

export async function addTempahan(data: Omit<SewaanTempahan, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'sewaan_tempahan'), data)
  return ref.id
}

export async function updateTempahan(id: string, data: Partial<SewaanTempahan>): Promise<void> {
  await updateDoc(doc(db, 'sewaan_tempahan', id), data)
}

export async function deleteTempahan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sewaan_tempahan', id))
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

// ── Vendor Katering ───────────────────────────────────────────
export async function getActiveVendors(): Promise<VendorKatering[]> {
  const q = query(collection(db, 'vendor_katering'), where('status', '==', 'active'))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as VendorKatering))
  return items.sort((a, b) => a.nama.localeCompare(b.nama))
}

export async function getAllVendors(): Promise<VendorKatering[]> {
  const snap = await getDocs(collection(db, 'vendor_katering'))
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as VendorKatering))
  return items.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
}

export async function addVendor(data: Omit<VendorKatering, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'vendor_katering'), data)
  return ref.id
}

export async function updateVendor(id: string, data: Partial<VendorKatering>): Promise<void> {
  await updateDoc(doc(db, 'vendor_katering', id), data)
}

export async function deleteVendor(id: string): Promise<void> {
  await deleteDoc(doc(db, 'vendor_katering', id))
}

export async function getVendorByUid(uid: string): Promise<VendorKatering | null> {
  const q = query(collection(db, 'vendor_katering'), where('uid', '==', uid))
  const snap = await getDocs(q)
  if (snap.empty) return null
  const d = snap.docs[0]
  return { id: d.id, ...d.data() } as VendorKatering
}

export async function getVendorTempahan(vendorId: string): Promise<SewaanTempahan[]> {
  const q = query(collection(db, 'sewaan_tempahan'), where('katering.vendorId', '==', vendorId))
  const snap = await getDocs(q)
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as SewaanTempahan))
  return items.sort((a, b) => b.tarikh.toMillis() - a.tarikh.toMillis())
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
