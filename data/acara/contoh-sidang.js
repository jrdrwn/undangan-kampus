/**
 * Contoh Data Acara: SIDANG AKHIR (Paket Plus • Tema Terang Resmi)
 */

const acara = {
  paket: "plus",
  jenisAcara: "sidang",
  tema: "terang-resmi",

  pemilik: {
    nama: "Contoh Nama Peserta Sidang",
    gelar: "",
    nim: "2022010115",
    kampus: "Universitas Contoh Indonesia",
    fakultas: "Fakultas Ilmu Komputer",
    jurusan: "Program Studi Teknik Informatika",
  },

  pembuka: "",

  detail: {
    tanggalISO: "2026-12-27T09:00:00+07:00",
    tanggalTeks: "Minggu, 27 Desember 2026",
    jam: "09.00 – 11.00 WIB",
    sesiWisuda: "",
    tempat: "Gedung Fakultas Ilmu Komputer",
    ruangSidang: "Ruang Sidang Utama Lt. 2",
    linkRuangOnline: "",
    alamat: "Jl. Contoh Pendidikan No. 10, Kec. Contoh, Kota Contoh",
    googleMapsUrl: "https://maps.google.com/?q=Institut+Teknologi+Bandung",
  },

  akademik: {
    judulProposal: "",
    judulPenelitian:
      "Pengembangan Aplikasi Web Manajemen Undangan dan Kehadiran Acara Kampus dengan Arsitektur Modular",
    abstrak:
      "Tugas akhir ini membahas perancangan, implementasi, dan evaluasi aplikasi web undangan acara kampus yang ringan di perangkat seluler serta mudah dikelola.",
    tautanDokumen: {
      label: "Lihat Ringkasan Tugas Akhir (Contoh)",
      url: "/contoh-dokumen-hasil.html",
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
        peran: "Ketua Penguji",
        nama: "Prof. Dr. Contoh Ketua Penguji, M.Sc.",
      },
      {
        peran: "Sekretaris Penguji",
        nama: "Dr. Contoh Sekretaris Penguji, M.Kom.",
      },
      {
        peran: "Anggota Penguji I",
        nama: "Contoh Penguji Anggota Satu, M.Cs.",
      },
      {
        peran: "Anggota Penguji II",
        nama: "Contoh Penguji Anggota Dua, M.T.",
      },
    ],
  },

  foto: {
    utama:
      "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1000&q=80",
    captionUtama: "Persiapan Sidang Tugas Akhir",
    tambahan: [
      {
        src: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?auto=format&fit=crop&w=800&q=80",
        caption: "Ruang Sidang Fakultas",
      },
      {
        src: "https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=800&q=80",
        caption: "Langkah Menuju Kelulusan",
      },
    ],
  },

  catatan: {
    dressCode: "Pakaian rapi dan sopan",
    catatanTamu: "Sesi foto bersama dan ucapan selamat dilakukan setelah sidang selesai.",
    aturanRuanganSidang:
      "Selama ujian sidang berlangsung, tamu dan keluarga dimohon menunggu di area lobi depan ruang sidang. Pintu ruangan dibuka kembali setelah pengumuman hasil.",
  },

  amplopDigital: {
    aktif: true,
    catatan:
      "Doa dan kehadiran Anda sudah sangat berarti. Jika ingin mengirimkan tanda kasih, dapat melalui:",
    rekening: [
      {
        bank: "Bank Contoh (Mandiri)",
        nomor: "1400-0000-12345",
        atasNama: "Contoh Nama Peserta Sidang",
      },
    ],
  },

  // Lagu latar opsional (kosongkan url jika tidak ingin memakai musik)
  musik: {
    judul: "Instrumental Sidang",
    url: "contoh-instrumental.wav",
  },

  dashboard: {
    kodeAkses: "123456",
    daftarTamuAwal: [
      {
        id: "tamu-sd-1",
        nama: "Keluarga Inti",
        kategori: "keluarga",
        statusUndangan: "sudah_dikirim",
        nomorWa: "",
      },
      {
        id: "tamu-sd-2",
        nama: "Rekan Satu Angkatan",
        kategori: "teman",
        statusUndangan: "belum_dikirim",
        nomorWa: "",
      },
    ],
    checklistAwal: [
      { id: "cek-sd-1", teks: "Cetak 4 rangkap dokumen skripsi", selesai: false },
      { id: "cek-sd-2", teks: "Siapkan pakaian sidang (jas almamater)", selesai: false },
      { id: "cek-sd-3", teks: "Cek ruang sidang dan laptop", selesai: false },
      { id: "cek-sd-4", teks: "Hubungi keluarga dan teman", selesai: false },
    ],
  },
};

export default acara;
