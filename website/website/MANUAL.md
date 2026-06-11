# Manual Pengguna — Panel Admin Masjid Al-Itisam

Dokumen ini adalah panduan lengkap untuk pentadbir masjid dalam menguruskan laman web Masjid Al-Itisam.

---

## Isi Kandungan

1. [Log Masuk](#1-log-masuk)
2. [Dashboard](#2-dashboard)
3. [Urus Program / Acara](#3-urus-program--acara)
4. [Urus Pengumuman](#4-urus-pengumuman)
5. [Urus Galeri](#5-urus-galeri)
6. [Urus Keperluan Sumbangan](#6-urus-keperluan-sumbangan)
7. [Tetapan Laman](#7-tetapan-laman)
8. [Urus Pengguna Admin](#8-urus-pengguna-admin)
9. [Soalan Lazim](#9-soalan-lazim)

---

## 1. Log Masuk

**URL:** `https://masjidalitisam.vercel.app/auth/login`

1. Masukkan **e-mel** dan **kata laluan** yang telah diberikan oleh superadmin.
2. Klik **Log Masuk**.
3. Anda akan dibawa ke Dashboard admin.

> Jika terlupa kata laluan, hubungi superadmin untuk reset.

---

## 2. Dashboard

Selepas log masuk, anda akan melihat halaman Dashboard yang menunjukkan ringkasan jumlah program, pengumuman, dan item galeri.

Panel navigasi di sebelah kiri mengandungi semua menu yang boleh diakses.

---

## 3. Urus Program / Acara

**Menu:** Klik **Program** di panel kiri.

### Tambah Program Baru

1. Klik butang **+ Tambah Program**.
2. Isi maklumat berikut:

| Medan | Penerangan | Contoh |
|---|---|---|
| Tajuk | Nama program | "Kuliah Maghrib Mingguan" |
| Penceramah | Nama ustaz/penceramah | "Ustaz Ahmad Fauzi" |
| Kategori | Jenis program | Kuliah / Kelas Mengaji / Kursus / Ceramah / Seminar / Komuniti |
| Sesi Kuliah | (Kuliah sahaja) Waktu sesi | Subuh / Dhuha / Maghrib |
| Masa | Waktu program | Selepas Solat Maghrib |
| Tarikh | Tarikh program | 15/06/2026 |
| Lokasi | Tempat program | Dewan Utama |
| Penerangan | Huraian lengkap program | (boleh gunakan Enter untuk baris baru) |
| Gambar Acara | Poster/gambar program | Muat naik fail imej |

3. **Tetapkan fokus gambar** — klik pada bahagian gambar yang ingin ditonjolkan pada kad program.
4. Tanda **Utamakan (Featured)** jika program ini penting dan perlu diutamakan.
5. Klik **Cipta Acara**.

### Edit Program

1. Di senarai program, klik **Edit** pada program yang ingin diubah.
2. Buat perubahan dan klik **Simpan Perubahan**.

### Arkib Program

Program lama yang sudah berlalu boleh diarkib supaya tidak muncul di halaman utama tetapi masih tersimpan.

1. Edit program berkenaan.
2. Tanda kotak **Arkib**.
3. Simpan.

### Padam Program

1. Di senarai program, klik **Padam**.
2. Sahkan pemadaman.

> **Nota:** Pemadaman adalah kekal. Gunakan Arkib jika hanya ingin menyembunyikan program.

---

## 4. Urus Pengumuman

**Menu:** Klik **Pengumuman** di panel kiri.

### Tambah Pengumuman Baru

1. Klik **+ Tambah Pengumuman**.
2. Isi maklumat:

| Medan | Penerangan |
|---|---|
| Tajuk | Tajuk ringkas pengumuman |
| Isi | Kandungan penuh pengumuman |
| Jenis | Penting / Notis / Kemas Kini |
| Tarikh Jadual | Tarikh pengumuman mula dipaparkan |
| Pin | Tanda untuk kekalkan pengumuman di bahagian atas |

3. Klik **Simpan**.

### Pin Pengumuman

Pengumuman yang ditanda **Pin** akan sentiasa muncul di bahagian atas senarai, berguna untuk maklumat penting jangka panjang.

---

## 5. Urus Galeri

**Menu:** Klik **Galeri** di panel kiri.

### Muat Naik Gambar/Video

1. Klik **Muat Naik Media**.
2. Pilih fail gambar (JPG, PNG) atau video (MP4).
3. Tambah kapsyen (pilihan).
4. Klik **Muat Naik**.

### Padam Media

1. Klik ikon padam pada item yang ingin dibuang.
2. Sahkan pemadaman.

> Saiz fail yang disyorkan: gambar di bawah 5MB untuk memastikan laman web memuatkan dengan pantas.

---

## 6. Urus Keperluan Sumbangan

**Menu:** Klik **Sumbangan** di panel kiri.

Bahagian ini membolehkan anda menambah item keperluan masjid dengan bar kemajuan untuk menunjukkan kepada jemaah berapa banyak yang telah terkumpul.

### Tambah Item Keperluan

1. Klik **+ Tambah Item**.
2. Isi maklumat:

| Medan | Penerangan | Contoh |
|---|---|---|
| Tajuk Keperluan | Nama item | "Baik pulih tandas lelaki" |
| Jumlah Sasaran (RM) | Jumlah yang diperlukan | 10000 |
| Jumlah Terkumpul (RM) | Jumlah yang sudah dikumpul (boleh 0) | 3500 |
| Penerangan | Maklumat tambahan (tekan Enter untuk baris baru) | "Saiz: 20x60x70\nJenis: Baldu" |
| Paparkan pada laman awam | Tanda untuk tunjukkan kepada jemaah | ✓ |

3. Klik **Tambah**.

### Kemaskini Jumlah Terkumpul

Apabila ada sumbangan diterima:

1. Klik **Edit** pada item berkenaan.
2. Kemaskini **Jumlah Terkumpul**.
3. Klik **Simpan Perubahan**.

Bar kemajuan akan dikemaskini secara automatik di laman awam.

### Sembunyikan Item

Jika item sudah selesai atau tidak perlu dipaparkan buat sementara:

1. Klik butang **Aktif** / **Tersembunyi** pada baris item.
2. Status akan bertukar serta-merta tanpa perlu simpan semula.

---

## 7. Tetapan Laman

**Menu:** Klik **Tetapan** di panel kiri.

### Maklumat Masjid

Kemaskini nama, alamat, nombor telefon, e-mel, dan koordinat GPS masjid.

> Koordinat GPS digunakan untuk pengiraan waktu solat yang tepat.

### Gambar QR Sumbangan

1. Di bahagian **QR Sumbangan**, klik **Muat Naik QR**.
2. Pilih gambar QR kod bank/e-wallet anda.
3. Simpan.

QR kod akan dipaparkan di halaman Sumbangan untuk jemaah mengimbas.

### Hadith & Ayat Al-Quran

Kemaskini hadith dan ayat yang dipaparkan di halaman utama dan halaman Tentang.

- **Hadith:** Masukkan teks Arab, terjemahan Melayu, dan sumber.
- **Ayat:** Masukkan teks Arab, terjemahan, dan rujukan surah.

### Maklumat Sumbangan

Teks penerangan di halaman Sumbangan boleh diubah di sini (contoh: tujuan sumbangan, cara penggunaan dana).

---

## 8. Urus Pengguna Admin

**Menu:** Klik **Pengguna** di panel kiri.

> Bahagian ini **hanya boleh diakses oleh Superadmin**.

### Tambah Admin Baru

1. Admin baru perlu **daftar akaun Firebase** terlebih dahulu menggunakan e-mel dan kata laluan.
2. Setelah akaun dibuat, salin **UID** pengguna dari Firebase Console.
3. Di halaman Pengguna, klik **+ Tambah Admin**.
4. Masukkan UID, nama, e-mel, dan pilih peranan:
   - **superadmin** — akses penuh termasuk urus pengguna
   - **ajk** — akses standard (program, pengumuman, galeri, sumbangan, tetapan)
5. Simpan.

### Padam Admin

1. Klik **Padam** pada admin berkenaan.
2. Ini hanya membuang akses admin — akaun Firebase mereka masih wujud.

---

## 9. Soalan Lazim

**S: Saya tambah program tapi tidak muncul di laman utama?**
J: Pastikan program tidak ditanda **Arkib**. Program yang sudah berlalu (tarikh lampau) masih akan muncul di carousel laman utama.

**S: Gambar program tidak kelihatan cantik pada kad?**
J: Gunakan fungsi **tetapkan fokus** — klik pada bahagian gambar yang paling penting semasa muat naik. Ini memastikan bahagian itu ditonjolkan pada kad program.

**S: Boleh saya gunakan Enter/baris baru dalam penerangan?**
J: Ya. Tekan Enter semasa menaip dalam kotak Penerangan. Baris baru akan dipaparkan dengan tepat di laman awam.

**S: Berapa saiz gambar yang sesuai untuk poster program?**
J: Saiz disyorkan: **1200 × 800 piksel** (nisbah 3:2) atau lebih besar. Format JPG atau PNG, saiz fail di bawah 5MB.

**S: Pengumuman saya tidak muncul di laman awam?**
J: Semak **Tarikh Jadual** — pengumuman hanya muncul pada atau selepas tarikh yang ditetapkan.

**S: Bagaimana untuk tukar kata laluan?**
J: Hubungi superadmin atau gunakan Firebase Console untuk reset kata laluan.

---

*Dokumen ini dikemaskini: Mei 2026*
*Untuk bantuan teknikal, hubungi pembangun laman web.*
