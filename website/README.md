# Masjid Al-Itisam — Website Rasmi

Laman web rasmi Masjid Al-Itisam, dibina dengan Next.js 14 dan Firebase. Merangkumi laman awam untuk jemaah dan panel admin untuk pengurusan masjid.

Live: [masjidalitisam.vercel.app](https://masjidalitisam.vercel.app)
Repo: [github.com/syazwanrazak/masjidalitisam](https://github.com/syazwanrazak/masjidalitisam)

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | CSS-in-JS (inline styles) + custom CSS tokens |
| Font | Sora (body), Cormorant Garamond (display), Amiri (Arabic) |
| Database | Firebase Firestore |
| Auth | Firebase Authentication |
| Storage | Firebase Storage |
| Deployment | Vercel (Hobby — free tier) |
| Prayer Times | adhan-js (client-side calculation) |

---

## Features

### Public Site

| Page | Route | Description |
|---|---|---|
| Home | `/` | Hero, prayer times strip, event carousel, hadith |
| Waktu Solat | `/waktu-solat` | Live prayer times with weekly schedule |
| Program | `/program` | All events with category filter |
| Program Detail | `/program/[id]` | Full event detail with image and info |
| Pengumuman | `/pengumuman` | Announcements list |
| Galeri | `/galeri` | Photo/video gallery |
| Sumbangan | `/sumbangan` | Donation QR, bank info, keperluan masjid progress |
| Tentang | `/tentang` | About mosque, committee, hadith |
| Hubungi | `/hubungi` | Contact info and map |

### Admin Panel (`/admin`)

| Page | Route | Description |
|---|---|---|
| Dashboard | `/admin` | Overview stats |
| Program | `/admin/program` | Add / edit / archive events |
| Pengumuman | `/admin/pengumuman` | Add / edit / pin announcements |
| Galeri | `/admin/galeri` | Upload and manage gallery media |
| Sumbangan | `/admin/sumbangan` | Manage keperluan masjid with progress tracking |
| Tetapan | `/admin/tetapan` | Site settings, donation QR, hadith, verse |
| Pengguna | `/admin/pengguna` | Manage admin users (superadmin only) |

---

## Firebase Collections

| Collection | Description |
|---|---|
| `events` | Program / acara masjid |
| `announcements` | Pengumuman |
| `gallery` | Gambar dan video galeri |
| `keperluan` | Item keperluan sumbangan |
| `settings` | Tetapan laman (satu dokumen: `main`) |
| `admins` | Senarai admin (uid → role) |

---

## Getting Started (Local Development)

### 1. Clone the repo

```bash
git clone https://github.com/syazwanrazak/masjidalitisam.git
cd masjidalitisam
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your Firebase config:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

NEXT_PUBLIC_MOSQUE_LAT=3.1390
NEXT_PUBLIC_MOSQUE_LNG=101.6869
```

### 3. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push to GitHub (already set up)
2. Connect repo on [vercel.com](https://vercel.com)
3. Add all 8 environment variables in Vercel project settings
4. Deploy — Vercel auto-deploys on every push to `master`

---

## Project Structure

```
src/
├── app/
│   ├── (public)/          # Public-facing pages
│   ├── (admin)/           # Admin panel pages
│   └── auth/login/        # Login page
├── components/
│   ├── admin/             # Admin UI components
│   ├── public/            # Public UI components
│   ├── patterns/          # Decorative SVG patterns
│   └── ui/                # Base UI components
├── hooks/                 # useAuth, usePrayerTimes
├── lib/
│   ├── firebase/          # Firestore, Storage, Auth config
│   ├── prayer/            # Prayer time calculation
│   └── utils.ts           # Date formatting helpers
└── types/                 # TypeScript interfaces
```

---

## Environment & Secrets

- `.env.local` is git-ignored — never committed
- All Firebase keys are `NEXT_PUBLIC_` prefixed (client-side only, no server secrets)
- Firebase Security Rules should be configured to restrict write access to authenticated admins only

---

## License

Private project for Masjid Al-Itisam. Not open source.
