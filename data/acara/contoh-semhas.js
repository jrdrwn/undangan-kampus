/**
 * Contoh Data Acara: SEMINAR HASIL (Paket Plus • Tema Gelap Resmi)
 */

const acara = {
  paket: "plus",
  jenisAcara: "semhas",
  tema: "gelap-resmi",

  pemilik: {
    nama: "Contoh Nama Peneliti",
    gelar: "",
    nim: "2022020088",
    kampus: "Universitas Contoh Indonesia",
    fakultas: "Fakultas Ekonomi dan Bisnis",
    jurusan: "Program Studi Manajemen",
  },

  pembuka: "",

  detail: {
    tanggalISO: "2026-12-22T13:30:00+07:00",
    tanggalTeks: "Selasa, 22 Desember 2026",
    jam: "13.30 – 15.00 WIB",
    sesiWisuda: "",
    tempat: "Gedung Pascasarjana",
    ruangSidang: "Ruang Sidang B-301, Gedung Ekonomi",
    linkRuangOnline: "",
    alamat: "Jl. Contoh Merdeka No. 21, Kota Contoh",
    googleMapsUrl: "https://maps.google.com/?q=Universitas+Gadjah+Mada",
  },

  akademik: {
    judulProposal: "",
    judulPenelitian:
      "Analisis Faktor Kepuasan Pelanggan pada Layanan Digital UMKM di Wilayah Perkotaan",
    abstrak:
      "Penelitian ini memaparkan hasil survei dan pengujian terhadap faktor kecepatan layanan, kemudahan transaksi, dan kejelasan informasi pada layanan digital UMKM.",
    tautanDokumen: {
      label: "Buka Ringkasan Hasil & Slide (Contoh)",
      url: "/contoh-dokumen-hasil.html",
    },
    pembimbing: [
      {
        peran: "Dosen Pembimbing I",
        nama: "Prof. Dr. Contoh Pembimbing, M.M.",
      },
      {
        peran: "Dosen Pembimbing II",
        nama: "Contoh Pembimbing Pendamping, M.B.A.",
      },
    ],
    penguji: [
      {
        peran: "Dosen Penguji I",
        nama: "Dr. Contoh Penguji Utama, M.Si.",
      },
      {
        peran: "Dosen Penguji II",
        nama: "Contoh Penguji Pendamping, M.M.",
      },
    ],
  },

  foto: {
    utama:
      "https://images.unsplash.com/photo-1623461487986-9400110de28e?auto=format&fit=crop&w=1000&q=80",
    captionUtama: "Presentasi Seminar Hasil Penelitian",
    tambahan: [
      {
        src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
        caption: "Gedung Fakultas & Kampus",
      },
    ],
  },

  catatan: {
    dressCode: "Formal / semi-formal",
    catatanTamu: "Mohon menonaktifkan nada dering ponsel selama sesi pemaparan.",
    aturanRuanganSidang: "",
  },

  amplopDigital: {
    aktif: true,
    catatan:
      "Kehadiran dan doa Anda sudah sangat berarti. Jika berkenan mengirimkan tanda kasih, dapat melalui rekening berikut:",
    rekening: [
      {
        bank: "Bank Contoh (BNI)",
        nomor: "0987-6543-21",
        atasNama: "Contoh Nama Peneliti",
      },
    ],
  },

  dashboard: {
    kodeAkses: "123456",
    daftarTamuAwal: [
      {
        id: "tamu-sh-1",
        nama: "Siti Rahmawati",
        kategori: "teman",
        statusUndangan: "belum_dikirim",
        nomorWa: "",
      },
    ],
    checklistAwal: [
      { id: "cek-sh-1", teks: "Siapkan file presentasi dan cadangan", selesai: false },
      { id: "cek-sh-2", teks: "Cetak dokumen hasil penelitian", selesai: false },
      { id: "cek-sh-3", teks: "Cek proyektor dan ruang seminar", selesai: false },
    ],
  },
};

export default acara;
