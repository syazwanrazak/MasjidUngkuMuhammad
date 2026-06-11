# Masjid Al-Itisam — Website Design Spec
Date: 2026-05-10
Package: Intermediate (RM 5,000)

---

## 1. Overview

A Bahasa Malaysia-primary community website for Masjid Al-Itisam. Public-facing pages use the existing earthy/teal/brass prototype design. An English-UI admin panel lets AJK committee members manage content without technical knowledge.

---

## 2. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) + TypeScript | Vercel-native, static output, easy routing |
| Styling | Tailwind CSS | Rapid, consistent, utility-first |
| Admin UI | shadcn/ui | Accessible components, no design work needed |
| Database | Firebase Firestore | Quote-specified, real-time, free tier generous |
| Auth | Firebase Authentication (email/password) | Simple for AJK, no magic links |
| Storage | Firebase Storage | Gallery images/videos |
| Hosting | Vercel (static export) | Quote-specified |
| Prayer times | adhan-js (client-side) | Zero API calls, zero server cost |

---

## 3. Architecture

**Static Shell + Client-Side Firebase** pattern:

- Vercel serves pure static HTML/CSS/JS — zero serverless function invocations during normal browsing
- All dynamic content (events, announcements, gallery) is fetched client-side from Firestore
- Prayer times calculated in the browser via adhan-js using the mosque's GPS coordinates
- Admin panel talks directly to Firebase — no Next.js API routes needed for CRUD
- Announcement scheduling: `scheduledAt` field in Firestore, browser filters `where scheduledAt <= now()`
- No ISR, no cron jobs, no server functions for content delivery

This keeps the Vercel free tier usage near zero indefinitely.

---

## 4. Public Routes (BM)

| Route | Page | Content source |
|---|---|---|
| `/` | Laman Utama | Static shell + Firestore (events, announcements, campaigns) |
| `/waktu-solat` | Waktu Solat | adhan-js (client-side, GPS coords) |
| `/acara` | Acara & Kelas | Firestore `events` collection |
| `/acara/[id]` | Butiran Acara | Firestore `events/{id}` |
| `/galeri` | Galeri | Firestore `gallery` + Firebase Storage URLs |
| `/sumbangan` | Info Sumbangan | Firestore `settings.donationInfo` |
| `/pengumuman` | Pengumuman | Firestore `announcements` (filtered by scheduledAt) |
| `/tentang` | Tentang Kami | Firestore `settings.about` + `settings.committee` |
| `/hubungi` | Hubungi Kami | Static (address, map embed, email) |

---

## 5. Admin Routes (English UI)

All routes under `/admin` are protected by Firebase Auth middleware.

| Route | Purpose |
|---|---|
| `/admin` | Dashboard — counts of upcoming events, pending announcements |
| `/admin/acara` | Event list (upcoming / past toggle) — add / edit / delete |
| `/admin/acara/[id]` | Event form — title BM, date, time, category, speaker, description, image upload, capacity |
| `/admin/pengumuman` | Announcement list — add / edit / delete / schedule |
| `/admin/galeri` | Gallery — drag-and-drop upload, delete |
| `/admin/tetapan` | Settings — about text, committee list, donation info, Hadith/Verse override |
| `/admin/pengguna` | User management — superadmin only, add/remove AJK accounts |
| `/auth/login` | Login page (email + password) |

---

## 6. Firestore Data Model

### `announcements/{id}`
```ts
{
  title: string
  body: string
  type: 'Penting' | 'Notis' | 'Kemas Kini'
  pinned: boolean
  scheduledAt: Timestamp   // show publicly only when now >= scheduledAt
  createdAt: Timestamp
  createdBy: string        // uid
}
```

### `events/{id}`
```ts
{
  titleMs: string          // BM title (primary)
  titleEn: string          // English title (optional)
  speaker: string
  category: 'Kuliah' | 'Kelas' | 'Bengkel' | 'Komuniti'
  date: Timestamp
  time: string             // "8:00 PM"
  description: string
  imageUrl: string         // Firebase Storage URL
  capacity: number
  spotsLeft: number
  featured: boolean
  archived: boolean        // auto-set when date passes
  createdAt: Timestamp
}
```

### `gallery/{id}`
```ts
{
  url: string              // Firebase Storage URL
  caption: string
  type: 'image' | 'video'
  uploadedAt: Timestamp
}
```

### `settings` (single document)
```ts
{
  mosqueName: string
  address: string
  phone: string
  email: string
  coordinates: { lat: number, lng: number }
  about: string
  committee: Array<{ name: string, role: string, imageUrl?: string }>
  donationInfo: string     // rich text / markdown
  hadith: { arabic: string, malay: string, source: string }
  verse: { arabic: string, malay: string, source: string }
}
```

### `admins/{uid}`
```ts
{
  name: string
  email: string
  role: 'superadmin' | 'ajk'
  createdAt: Timestamp
}
```

---

## 7. Design System

Carry over from the existing prototype:

| Token | Value |
|---|---|
| Primary font | Cormorant Garamond (display headings) |
| Body font | Inter |
| Arabic font | Amiri |
| Teal (primary) | `#1F3A3D` |
| Brass (accent) | `#B89455` |
| Olive | `#5C6B3F` |
| Cream (background) | `#F5EFE3` |
| Sand | `#E8DDC7` |

- Islamic geometric SVG patterns (StarKhatam, HeroGeo, MorphStar) carried into React components
- Animations: ken-burns hero, pulse-glow on current prayer, slow-rotate on geometric ornaments
- All public-facing text in Bahasa Malaysia

---

## 8. Prayer Times

- Library: `adhan-js`
- Calculation method: JAKIM (Malaysian standard)
- Coordinates: set in `settings.coordinates` (admin-configurable)
- Displayed: Subuh, Syuruk, Zohor, Asar, Maghrib, Isyak
- Features: current prayer highlight, countdown to next prayer, daily + weekly table

---

## 9. Admin UX Principles

- Login: email + password, remember session
- Forms: all fields labelled clearly, required fields marked, success/error toasts
- Event form: image upload with preview, category dropdown, date/time pickers
- Announcement form: schedule toggle (show date picker when enabled), pin toggle
- Gallery: grid view, click-to-delete with confirmation dialog
- Roles: `ajk` cannot access `/admin/pengguna` or `/admin/tetapan`

---

## 10. Scope Boundary (Intermediate Package)

**In scope:**
- All pages listed in section 4 & 5
- Firebase Auth with two roles
- Announcement scheduling (client-side time filter)
- Gallery with image + video support
- Donation info page (static content, no payment processing)
- Basic analytics via Vercel Analytics (free tier, zero config)

**Out of scope (Advanced Package):**
- Online payment / FPX integration
- Event registration / RSVP system
- Kariah (congregation) registration
- WhatsApp / email notification system
- Mobile app
