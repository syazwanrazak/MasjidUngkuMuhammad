# Masjid Al-Itisam — Hala Tuju & Idea Masa Hadapan

Dokumen ini merekodkan ciri-ciri yang sudah siap, yang sedang dirancang, dan idea jangka panjang untuk laman web Masjid Al-Itisam.

---

## Status Semasa

### Laman Awam
- [x] Halaman Utama (hero, waktu solat, carousel program, hadith)
- [x] Waktu Solat (live countdown, jadual mingguan)
- [x] Program / Acara (senarai, detail, gambar penuh)
- [x] Pengumuman
- [x] Galeri (gambar & video)
- [x] Sumbangan (QR kod, maklumat bank, keperluan masjid + progress bar)
- [x] Tentang Kami (info masjid, jawatankuasa)
- [x] Hubungi (alamat, peta, telefon)

### Panel Admin
- [x] Login admin (Firebase Auth)
- [x] Urus Program (tambah, edit, arkib, fokus gambar, featured)
- [x] Urus Pengumuman (tambah, edit, pin)
- [x] Urus Galeri (muat naik, padam)
- [x] Urus Keperluan Sumbangan (progress tracking, aktif/sembunyi)
- [x] Tetapan Laman (nama masjid, QR, hadith, ayat, koordinat GPS)
- [x] Urus Pengguna Admin (superadmin / ajk)

### Infrastruktur
- [x] Hosting di Vercel (auto-deploy dari GitHub)
- [x] Firebase Firestore, Auth, Storage
- [x] README & Manual Pengguna Admin

---

## Idea Masa Hadapan

---

### 1. Sistem Ahli Kariah + Korban (PRIORITI TINGGI)

**Konsep:**
Ahli kariah boleh mendaftar dan log masuk ke portal kariah. Melalui portal ini, mereka boleh menyertai korban tahunan dengan memilih bahagian mengikut kemampuan masing-masing — bukan tekanan, tapi jemputan untuk bersama.

**Falsafah UX:**
- Bukan donation agresif — lebih kepada "ada rezeki, jom sama-sama"
- Tunjukkan baki bahagian yang ada (cth: "3 daripada 7 bahagian masih kosong")
- Ahli kariah diberi keutamaan sebelum dibuka kepada umum
- Rasa dihargai — nama peserta dipaparkan (dengan izin), ucapan terima kasih, dan confetti/animasi ringkas selepas daftar
- Boleh daftar atas nama diri, keluarga, atau arwah

#### Pelan Pelaksanaan

**A. Pendaftaran & Login Ahli Kariah**

Data yang perlu dikumpul semasa daftar:

| Medan | Penerangan |
|---|---|
| Nama penuh | Seperti dalam MyKad |
| No. MyKad | Untuk pengesahan identiti |
| No. telefon | WhatsApp untuk notifikasi |
| Alamat | Dalam kawasan kariah atau tidak |
| E-mel | Untuk log masuk (pilihan) |
| Tahun daftar | Auto — tahun semasa |

Flow:
1. Kariah pergi ke `/kariah/daftar`
2. Isi borang pendaftaran
3. Admin sahkan keahlian (manual atau auto)
4. Kariah boleh log masuk di `/kariah/login`
5. Dashboard peribadi kariah

**B. Modul Korban**

Jenis haiwan korban:
- **Lembu** — 7 bahagian (RM X per bahagian)
- **Kambing** — 1 bahagian penuh (RM X)

Flow kariah daftar korban:
1. Buka `/kariah/korban`
2. Lihat senarai kempen korban aktif (cth: "Korban Aidiladha 1447H")
3. Pilih haiwan dan berapa bahagian (1 bahagian minimum)
4. Isi niat: Diri sendiri / Ahli keluarga / Arwah (boleh tambah nama)
5. Lihat jumlah (RM) — tiada tekanan untuk bayar lebih
6. Sahkan penyertaan
7. Terima halaman pengesahan yang mesra + ucapan "Jazakallahu Khairan"
8. Admin terima notifikasi pendaftaran baru

**C. Keutamaan Kariah**

- Tempoh keutamaan kariah: tetapkan oleh admin (cth: 2 minggu pertama)
- Selepas tempoh tamat, bahagian yang tinggal dibuka kepada umum
- Laman awam akan tunjukkan: "X bahagian masih ada" (tanpa login)

**D. Admin — Urus Korban**

Admin boleh:
- Cipta kempen korban (nama, haiwan, jumlah bahagian, harga, tarikh akhir)
- Lihat senarai pendaftaran + status pembayaran
- Kemaskini status bayar (belum bayar / sudah bayar / disahkan)
- Export senarai peserta (untuk rekod masjid)
- Tutup pendaftaran apabila penuh

**E. Struktur Data (Firebase)**

```
kariah_users/
  {uid}/
    name, ic, phone, address, email
    isVerified: boolean
    joinedAt: Timestamp

korban_campaigns/
  {id}/
    title: "Korban Aidiladha 1447H"
    haiwan: "lembu" | "kambing"
    totalBahagian: 7
    pricePerBahagian: 1200
    deadline: Timestamp
    kariah_priority_until: Timestamp
    active: boolean
    createdAt: Timestamp

korban_bookings/
  {id}/
    campaignId: string
    userId: string
    userName: string
    bahagian: number
    niat: "diri" | "keluarga" | "arwah"
    niatNames: string[]   // nama ahli keluarga / arwah
    amount: number
    paymentStatus: "pending" | "paid" | "confirmed"
    createdAt: Timestamp
```

**F. Checklist Pelaksanaan**

- [ ] Reka bentuk halaman `/kariah` (portal utama)
- [ ] Borang pendaftaran ahli kariah (`/kariah/daftar`)
- [ ] Firebase Auth untuk kariah (e-mel/telefon)
- [ ] Halaman login kariah (`/kariah/login`)
- [ ] Dashboard kariah (profil, sejarah korban)
- [ ] Halaman senarai kempen korban (`/kariah/korban`)
- [ ] Borang daftar korban (pilih bahagian, isi niat)
- [ ] Halaman pengesahan / terima kasih selepas daftar
- [ ] Admin: halaman urus kempen korban
- [ ] Admin: senarai pendaftaran + kemaskini status bayar
- [ ] Admin: export CSV peserta korban
- [ ] Paparan baki bahagian di laman awam (tanpa login)
- [ ] Notifikasi WhatsApp / e-mel kepada peserta (opsional, fasa 2)

---

### 2. Jadual Kuliah Berulang (Recurring)

**Konsep:**
Kuliah mingguan (Subuh, Dhuha, Maghrib) berlaku setiap minggu pada hari yang sama. Sistem sekarang memerlukan admin cipta semula setiap kali. Tambah fungsi "berulang" supaya kuliah auto-dijana minggu demi minggu.

- [ ] Tambah medan `recurring: boolean` dan `recurringDay: string` pada event
- [ ] Auto-jana entry mingguan dalam Firestore
- [ ] Paparkan sebagai jadual tetap di `/program`

---

### 3. Sistem Notifikasi

**Konsep:**
Hantar peringatan kepada jemaah/kariah apabila ada program atau pengumuman baru.

**Pilihan:**
- **WhatsApp Blast** — admin masukkan mesej, sistem jana link wa.me untuk blast (mudah, tiada kos)
- **Web Push Notification** — jemaah subscribe di laman web, terima notification di telefon
- **Telegram Channel** — integrate dengan Telegram bot

- [ ] Fasa 1: WhatsApp blast generator (admin copy-paste mesej siap format)
- [ ] Fasa 2: Web Push via Firebase Cloud Messaging (FCM)
- [ ] Fasa 3: Telegram bot integration

---

### 4. Kempen Wakaf / Tabung Khas

**Konsep:**
Mirip dengan Keperluan Sumbangan yang ada sekarang, tapi dengan:
- Nombor akaun bank berasingan untuk setiap kempen
- QR kod unik per kempen
- Laporan pendedahan (transparency report) — tunjukkan kepada jemaah bagaimana wang digunakan
- Sijil penyertaan digital boleh dimuat turun

- [ ] Reka borang kempen wakaf
- [ ] QR kod per kempen
- [ ] Halaman laporan penggunaan dana

---

### 5. Portal Solat Jenazah & Takziah

**Konsep:**
Jemaah boleh tahu apabila ada solat jenazah di masjid.

- [ ] Admin boleh tambah notis jenazah (nama arwah, waktu solat jenazah)
- [ ] Papar di halaman utama atau pengumuman sebagai notis khas
- [ ] Auto-tamat selepas 24 jam

---

### 6. Buku Tamu Digital / Maklum Balas

**Konsep:**
Jemaah boleh tinggalkan ulasan atau maklum balas tentang program.

- [ ] Rating bintang untuk program
- [ ] Ruangan komen ringkas (diluluskan admin sebelum papar)
- [ ] Testimoni boleh dipaparkan di halaman Tentang

---

### 7. Kad Ahli Digital

**Konsep:**
Setiap ahli kariah yang berdaftar mendapat kad ahli digital yang boleh ditunjukkan semasa hadir program khas.

- [ ] QR kod unik per ahli kariah
- [ ] Admin boleh scan untuk verify kehadiran
- [ ] Boleh dimuat turun sebagai PNG/PDF

---

## Nota Teknikal untuk Pembangun

### Untuk Sistem Kariah Login
- Guna Firebase Auth (kaedah berasingan dari admin — sama-sama Firebase tapi koleksi `kariah_users` vs `admins`)
- Route group baru: `src/app/(kariah)/` untuk semua halaman kariah
- Middleware perlu dibezakan antara admin route dan kariah route
- Pertimbangkan Firebase Security Rules yang ketat: kariah hanya boleh baca/tulis data sendiri

### Firebase Security Rules yang Dicadangkan
```
// Kariah boleh baca kempen korban yang aktif
match /korban_campaigns/{id} {
  allow read: if resource.data.active == true;
  allow write: if isAdmin();
}

// Kariah hanya boleh baca/tulis booking sendiri
match /korban_bookings/{id} {
  allow read, write: if request.auth.uid == resource.data.userId;
  allow read, write: if isAdmin();
}

// Data kariah — hanya boleh baca/tulis sendiri
match /kariah_users/{uid} {
  allow read, write: if request.auth.uid == uid;
  allow read: if isAdmin();
}
```

---

*Dokumen ini dikemaskini: Mei 2026*
*Idea baru boleh ditambah di sini untuk perbincangan sebelum dilaksanakan.*
