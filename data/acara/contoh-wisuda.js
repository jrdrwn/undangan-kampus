/**
 * Contoh Data Acara: WISUDA (Paket Plus • Tema Terang Resmi)
 * Duplikat file ini untuk setiap pembeli baru, lalu daftarkan di data/index.js.
 */

const acara = {
  paket: "plus", // "biasa" | "plus"
  jenisAcara: "wisuda", // "wisuda" | "sempro" | "semhas" | "sidang"
  tema: "terang-resmi", // "terang-resmi" | "gelap-resmi" | "kampus-hangat"

  pemilik: {
    nama: "Contoh Nama Kamu",
    gelar: "S.Kom.",
    nim: "2022010001",
    kampus: "Universitas Contoh Indonesia",
    fakultas: "Fakultas Ilmu Komputer",
    jurusan: "Program Studi Teknik Informatika",
  },

  pembuka: "",

  detail: {
    tanggalISO: "2026-12-20T09:00:00+07:00",
    tanggalTeks: "Minggu, 20 Desember 2026",
    jam: "09.00 – 11.30 WIB",
    sesiWisuda: "Sesi I (Pagi) — Registrasi mulai pukul 08.00 WIB",
    tempat: "Auditorium Gedung Rektorat Lt. 3",
    ruangSidang: "",
    linkRuangOnline: "",
    alamat: "Jl. Contoh Pendidikan No. 10, Kec. Contoh, Kota Contoh",
    googleMapsUrl: "https://maps.google.com/?q=Monumen+Nasional+Jakarta",
  },

  akademik: {},

  foto: {
    utama:
      "https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=1000&q=80",
    captionUtama: "Momen Kelulusan & Toga Wisuda",
    tambahan: [
      {
        src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
        caption: "Suasana Kampus Tercinta",
      },
      {
        src: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=800&q=80",
        caption: "Persiapan Hari Wisuda",
      },
    ],
  },

  catatan: {
    dressCode: "Pakaian rapi dan sopan (batik atau formal nuansa netral)",
    catatanTamu: "Mohon hadir 15 menit sebelum acara dimulai.",
    aturanRuanganSidang: "",
  },

  amplopDigital: {
    aktif: true,
    catatan:
      "Kehadiran dan doa Anda sudah sangat berarti. Apabila berkenan mengirimkan tanda kasih, dapat melalui rekening atau e-wallet berikut:",
    rekening: [
      {
        bank: "Bank Contoh (BCA)",
        nomor: "1234567890",
        atasNama: "Contoh Nama Kamu",
      },
      {
        bank: "E-Wallet Contoh (DANA / GoPay)",
        nomor: "0812-0000-0000",
        atasNama: "Contoh Nama Kamu",
      },
    ],
  },

  // Lagu latar opsional (kosongkan url jika tidak ingin memakai musik)
  musik: {
    judul: "Instrumental Wisuda",
    url: "contoh-instrumental.wav",
  },

  dashboard: {
    kodeAkses: "123456",
    daftarTamuAwal: [
      {
        id: "tamu-w-1",
        nama: "Budi Santoso",
        kategori: "teman",
        statusUndangan: "sudah_dikirim",
        nomorWa: "",
      },
      {
        id: "tamu-w-2",
        nama: "Keluarga Besar Bapak Ahmad",
        kategori: "keluarga",
        statusUndangan: "belum_dikirim",
        nomorWa: "",
      },
      {
        id: "tamu-w-3",
        nama: "Ibu Rina Wijaya",
        kategori: "dosen",
        statusUndangan: "belum_dikirim",
        nomorWa: "",
      },
    ],
    checklistAwal: [
      { id: "cek-w-1", teks: "Cetak daftar nama tamu", selesai: false },
      { id: "cek-w-2", teks: "Siapkan toga dan pakaian wisuda", selesai: false },
      { id: "cek-w-3", teks: "Cek lokasi acara dan area parkir", selesai: false },
      { id: "cek-w-4", teks: "Hubungi keluarga dan tamu utama", selesai: false },
    ],
  },
};

export default acara;
