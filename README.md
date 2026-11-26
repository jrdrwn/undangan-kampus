# Undangan Digital Acara Kampus (Multi-Pembeli / Hosted di Vercel)

Web app undangan digital mobile-first untuk **empat jenis acara kampus** dalam satu website (1 deployment Vercel, 1 database Neon, 1 akun ImageKit untuk banyak pembeli sekaligus):
- **Wisuda** (`wisuda`)
- **Seminar Proposal** (`sempro`)
- **Seminar Hasil** (`semhas`)
- **Sidang Akhir** (`sidang`)

Setiap pembeli mendapatkan link sendiri:
- Undangan umum: `https://domainkamu.com/<slug>`
- Undangan personal: `https://domainkamu.com/<slug>?to=Nama+Tamu`
- Dashboard tamu (khusus Paket Plus): `https://domainkamu.com/<slug>/dashboard`

Halaman utama (`/`) menampilkan katalog contoh 4 jenis acara untuk demo calon pembeli.

---

## 1. Cara Menjalankan di Lokal (Tanpa Credential)

Di lokal, aplikasi otomatis berjalan menggunakan penyimpanan lokal browser (`localStorage`, terisolasi per `<slug>`) dan foto lokal di `public/images/`. Tidak perlu akun Neon, ImageKit, atau file `.env`.

```bash
npm install
npm run dev
```

Buka di browser:
- Katalog demo: `http://localhost:3000`
- Contoh Wisuda (Paket Plus, Terang Resmi): `http://localhost:3000/contoh-wisuda?to=Budi+Santoso`
- Contoh Sempro (Paket Biasa, Kampus Hangat): `http://localhost:3000/contoh-sempro?to=Budi+Santoso`
- Contoh Semhas (Paket Plus, Gelap Resmi): `http://localhost:3000/contoh-semhas?to=Budi+Santoso`
- Contoh Sidang Akhir (Paket Plus, Terang Resmi): `http://localhost:3000/contoh-sidang?to=Budi+Santoso`

---

## 2. Cara Menambah Pembeli Baru (Tanpa Ubah Kode Tampilan)

1. Duplikat salah satu file di folder `data/acara/`, misalnya jadi `data/acara/budi-wisuda.js`.
2. Ubah isi data pembeli (nama, tanggal, tempat, foto, amplop, kode akses dashboard).
   - Kolom opsional yang dikosongkan (`""` atau `[]`) otomatis hilang dari tampilan.
3. Daftarkan file baru tersebut di `data/index.js`:
   ```js
   import budiWisuda from "./acara/budi-wisuda";

   const daftarAcara = {
     // ...
     "budi-wisuda": budiWisuda,
   };
   ```
4. Push ke GitHub -> Vercel otomatis deploy. Link pembeli langsung aktif di `/budi-wisuda` (dan `/budi-wisuda/dashboard` untuk Paket Plus).

---

## 3. Cara Mengganti Paket, Jenis Acara, dan Tema

Di file data pembeli (`data/acara/<slug>.js`), cukup ubah satu nilai:

- **Paket (`paket`)**:
  - `"biasa"` — hanya halaman undangan; dashboard `/<slug>/dashboard` dan tautannya tidak ditampilkan sama sekali.
  - `"plus"` — dashboard tamu di `/<slug>/dashboard` aktif.
- **Jenis acara (`jenisAcara`)**: `"wisuda"` | `"sempro"` | `"semhas"` | `"sidang"`.
- **Tema warna (`tema`)**:
  - `"terang-resmi"` — kertas kapas gading, aksen navy arsip & kuningan
  - `"gelap-resmi"` — noir obsidian, teks gading & aksen emas sampanye
  - `"kampus-hangat"` — linen hangat, aksen merah marun almamater & perunggu

---

## 4. Cara Membuka Dashboard Tamu (Paket Plus)

1. Pastikan `paket: "plus"` di file data pembeli.
2. Buka `/<slug>/dashboard` (atau klik tautan *Dashboard Pemilik Acara* di footer undangan).
3. Masukkan kode akses sesuai `dashboard.kodeAkses` di file data pembeli (contoh bawaan: `123456`).

> **Catatan keamanan:** Kode akses ini dirancang hanya untuk pemakaian dasar agar tamu biasa tidak membuka halaman pengelolaan secara tidak sengaja, **bukan** sistem keamanan tingkat tinggi.

---

## 5. Batas Mode Lokal (Penting)

Selama berjalan di **mode lokal** (tanpa `DATABASE_URL` Neon):
- Data tamu, RSVP, ucapan, catatan amplop, dan checklist disimpan di `localStorage` browser (dipisahkan per `<slug>`).
- **Data tidak berpindah antar HP atau antar browser.** Selama masih lokal, undangan dan dashboard harus dibuka dari perangkat & browser yang sama agar saling terbaca.
- Batas ini **otomatis hilang** setelah production di Vercel menggunakan **Neon**.

---

## 6. Jualan Kode Lisensi di Lynk.id (Autopilot via Google Sheets)

Model paling praktis tanpa database dan tanpa edit kode tiap ada pembeli baru:

1. Di Google Sheets, tempel [google-apps-script/Code.gs](./google-apps-script/Code.gs) ke **Extensions -> Apps Script**, jalankan `setupSheets` 1x (otomatis membuat 7 tab: `licenses`, `acara`, `guests`, `rsvps`, `wishes`, `gifts`, `checklist_items`), lalu **Deploy -> Web app** (`Execute as: Me`, `Who has access: Anyone`).
2. Masukkan **Web App URL** ke **Vercel -> Project Settings -> Environment Variables** sebagai `GOOGLE_SHEETS_WEBAPP_URL`.
3. Buat daftar kode lisensi di tab `licenses` (kolom `code`, `paket`: `biasa` atau `plus`, `status`: `available`), lalu masukkan daftar kode yang sama ke fitur **License Key / Unique Code** produk Anda di Lynk.id.
4. Setelah pembeli bayar di Lynk.id, mereka menerima kode lisensi + link `https://domainkamu.com/buat`.
5. Pembeli memasukkan kode di `/buat`, mengisi data acara + link foto Google Drive/URL, lalu klik **Aktifkan Lisensi & Buat Undangan**:
   - Kode otomatis ditandai `used` (tidak bisa dipakai ulang).
   - Data acara masuk ke tab `acara` dan link `https://domainkamu.com/<slug>` (+ `/<slug>/dashboard` untuk Paket Plus) langsung aktif otomatis.

> **Uji coba di lokal:** Buka `http://localhost:3000/buat` dan coba pakai kode contoh `DEMO-BIASA-01` atau `DEMO-PLUS-01`.

---

## 7. Opsi Upgrade: Neon (Postgres) + ImageKit

Jika nanti jumlah pembeli sudah sangat banyak dan Anda ingin pindah dari Google Sheets ke database Postgres (**Neon**) dan CDN gambar (**ImageKit**), cukup isi variabel berikut di **Vercel -> Project Settings -> Environment Variables** (hapus `GOOGLE_SHEETS_WEBAPP_URL` jika ingin beralih penuh ke Neon; lihat format di `.env.example`):

| Variabel | Kegunaan |
|---|---|
| `GOOGLE_SHEETS_WEBAPP_URL` | Web App URL Apps Script untuk mode Google Sheets (prioritas utama jika diisi) |
| `DATABASE_URL` | Connection string Postgres dari Neon (jalankan [db/schema.sql](./db/schema.sql) di Neon SQL Editor) |
| `IMAGEKIT_PUBLIC_KEY` | Public key ImageKit (sisi server) |
| `IMAGEKIT_PRIVATE_KEY` | Private key ImageKit (sisi server) |
| `IMAGEKIT_URL_ENDPOINT` | URL endpoint ImageKit (sisi server) |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | Public key ImageKit (sisi browser) |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | URL endpoint ImageKit (sisi browser) |
