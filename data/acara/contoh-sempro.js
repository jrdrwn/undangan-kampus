/**
 * Contoh Data Acara: SEMINAR PROPOSAL (Paket Biasa • Tema Kampus Hangat)
 */

const acara = {
  paket: "biasa", // Paket Biasa: dashboard tidak ditampilkan sama sekali
  jenisAcara: "sempro",
  tema: "kampus-hangat",

  pemilik: {
    nama: "Contoh Nama Mahasiswa",
    gelar: "",
    nim: "2023010042",
    kampus: "Universitas Contoh Nusantara",
    fakultas: "Fakultas Teknik",
    jurusan: "Program Studi Sistem Informasi",
  },

  pembuka: "",

  detail: {
    tanggalISO: "2026-12-18T10:00:00+07:00",
    tanggalTeks: "Jumat, 18 Desember 2026",
    jam: "10.00 – 11.30 WIB",
    sesiWisuda: "",
    tempat: "Gedung Fakultas Teknik",
    ruangSidang: "Ruang Seminar 204, Gedung Fakultas Teknik",
    linkRuangOnline: "https://meet.google.com/",
    alamat: "Jl. Contoh Kampus Barat No. 5, Kota Contoh",
    googleMapsUrl: "https://maps.google.com/?q=Universitas+Indonesia",
  },

  akademik: {
    judulProposal:
      "Perancangan Sistem Pemantauan Jadwal Seminar Akademik Berbasis Web untuk Efisiensi Administrasi Program Studi",
    judulPenelitian: "",
    abstrak:
      "Proposal ini mengkaji kebutuhan penjadwalan seminar dan pengelolaan berkas mahasiswa agar proses koordinasi antara mahasiswa, pembimbing, dan penguji berjalan lebih terstruktur.",
    tautanDokumen: {
      label: "",
      url: "",
    },
    pembimbing: [
      {
        peran: "Dosen Pembimbing I",
        nama: "Dr. Contoh Pembimbing Satu, M.Kom.",
      },
      {
        peran: "Dosen Pembimbing II",
        nama: "Contoh Pembimbing Dua, M.T.",
      },
    ],
    penguji: [
      {
        peran: "Dosen Penguji I",
        nama: "Dr. Contoh Penguji Satu, M.Sc.",
      },
      {
        peran: "Dosen Penguji II",
        nama: "Contoh Penguji Dua, M.Kom.",
      },
    ],
  },

  foto: {
    utama:
      "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?auto=format&fit=crop&w=1000&q=80",
    captionUtama: "Ruang Seminar & Presentasi Proposal",
    tambahan: [],
  },

  catatan: {
    dressCode: "Rapi dan sopan (kemeja atau batik)",
    catatanTamu: "Tamu dapat hadir langsung di ruangan atau bergabung melalui ruang online.",
    aturanRuanganSidang: "",
  },

  amplopDigital: {
    aktif: false,
    catatan: "",
    rekening: [],
  },

  dashboard: {
    kodeAkses: "123456",
    daftarTamuAwal: [],
    checklistAwal: [],
  },
};

export default acara;
