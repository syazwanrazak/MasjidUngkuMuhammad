import type { Timestamp } from 'firebase/firestore'

export type AnnouncementType = 'Penting' | 'Notis' | 'Kemas Kini'
export type EventCategory = 'Kuliah' | 'Kelas Mengaji' | 'Kursus' | 'Ceramah' | 'Seminar' | 'Komuniti'
export type MediaType = 'image' | 'video'
export type AdminRole = 'superadmin' | 'ajk'

export interface Announcement {
  id: string
  title: string
  body: string
  type: AnnouncementType
  pinned: boolean
  imageUrl?: string
  scheduledAt: Timestamp
  createdAt: Timestamp
  createdBy: string
}

export type KuliahSubcategory = 'Subuh' | 'Dhuha' | 'Maghrib'

export interface MasjidEvent {
  id: string
  titleMs: string
  titleEn?: string
  speaker: string
  category: EventCategory
  subcategory?: KuliahSubcategory
  date: Timestamp
  time: string
  lokasi?: string
  description: string
  imageUrl: string
  imagePosition?: string
  videoUrl?: string
  featured: boolean
  archived: boolean
  createdAt: Timestamp
}

export interface GalleryItem {
  id: string
  url: string
  caption: string
  type: MediaType
  uploadedAt: Timestamp
}

export interface CommitteeMember {
  name: string
  role: string
  phone?: string
  imageUrl?: string
}

export interface SiteSettings {
  mosqueName: string
  address: string
  phone: string
  email: string
  coordinates: { lat: number; lng: number }
  about: string
  aboutHeaderImageUrl?: string
  committee: CommitteeMember[]
  donationInfo: string
  donationQrUrl?: string
  hadith: { arabic: string; malay: string; source: string }
  verse: { arabic: string; malay: string; source: string }
}

export interface Admin {
  uid: string
  name: string
  username: string   // used for login; never an email
  role: AdminRole
  createdAt: Timestamp
}

export interface PrayerTime {
  id: string
  name: string
  malay: string
  arabic: string
  time: Date
  isPassive?: boolean
}

export interface SukarelawanSlot {
  id: string
  title: string
  description: string
  date: Timestamp
  deadline?: Timestamp
  totalSlot: number
  active: boolean
  createdAt: Timestamp
}

export interface SukarelawanPendaftaran {
  id: string
  slotId: string
  name: string
  phone: string
  saizBaju: string
  createdAt: Timestamp
}

export interface SumbanganItem {
  id: string
  title: string
  targetAmount: number
  collectedAmount: number
  description?: string
  active: boolean
  createdAt: Timestamp
}

export interface Jenazah {
  id: string
  namaArwah: string
  tarikhSolat: Timestamp
  catatan?: string
  imageUrl?: string
  createdAt: Timestamp
  expiresAt: Timestamp   // createdAt + 24h; client-side filter
}

// ── Khutbah Jumaat ───────────────────────────────────────────
export interface Khutbah {
  id: string
  tarikh: Timestamp        // date of the Friday sermon
  tajuk: string            // title
  penceramah: string       // speaker/imam name
  teks?: string            // full text content (optional)
  audioUrl?: string        // audio recording URL
  videoUrl?: string        // YouTube / Drive video link
  pdfUrl?: string          // PDF download link
  createdAt: Timestamp
}

export type AduanJenis = 'aduan' | 'cadangan'
export type AduanStatus = 'baru' | 'diproses' | 'selesai'

export interface Aduan {
  id: string
  jenis: AduanJenis
  nama?: string       // optional – can be anonymous
  telefon?: string
  email?: string
  mesej: string
  status: AduanStatus
  catatanAdmin?: string
  createdAt: Timestamp
}

// ── Kariah (Mosque Members) ───────────────────────────────────
export type Jantina = 'lelaki' | 'perempuan'

export interface Kariah {
  uid: string
  nama: string
  noKP: string          // IC number
  jantina: Jantina
  tarikhLahir: Timestamp
  alamat: string
  telefon: string
  email: string
  createdAt: Timestamp
}

// ── Khairat Kematian ─────────────────────────────────────────
export type KhairatStatus = 'aktif' | 'tamat' | 'pending'

export interface KhairatKematian {
  id: string            // same as kariahId
  kariahId: string
  status: KhairatStatus
  tarikhMula: Timestamp
  tarikhTamat: Timestamp
  jumlahBayaran: number  // RM30
  billCode?: string      // ToyyibPay bill code
  transactionId?: string
  renewals: number       // lifetime renewal count
  createdAt: Timestamp
  updatedAt: Timestamp
}
