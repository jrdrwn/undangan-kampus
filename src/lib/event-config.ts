import daftarAcaraRaw from "@data/index.js";
import type { ThemeKey } from "./themes";

export type PaketType = "biasa" | "plus";
export type JenisAcaraType = "wisuda" | "sempro" | "semhas" | "sidang";

export interface OrangPenting {
  peran: string;
  nama: string;
}

export interface FotoTambahan {
  src: string;
  caption?: string;
}

export interface RekeningAmplop {
  bank: string;
  nomor: string;
  atasNama: string;
}

export interface TamuAwal {
  id: string;
  nama: string;
  kategori: "keluarga" | "teman" | "dosen" | "lainnya";
  statusUndangan: "belum_dikirim" | "sudah_dikirim";
  nomorWa?: string;
}

export interface ChecklistAwal {
  id: string;
  teks: string;
  selesai: boolean;
}

export interface AcaraData {
  paket: PaketType;
  jenisAcara: JenisAcaraType;
  tema: ThemeKey;
  pemilik: {
    nama: string;
    gelar?: string;
    nim?: string;
    kampus?: string;
    fakultas?: string;
    jurusan?: string;
  };
  pembuka?: string;
  detail: {
    tanggalISO?: string;
    tanggalTeks?: string;
    jam?: string;
    sesiWisuda?: string;
    tempat?: string;
    ruangSidang?: string;
    linkRuangOnline?: string;
    alamat?: string;
    googleMapsUrl?: string;
  };
  akademik?: {
    judulProposal?: string;
    judulPenelitian?: string;
    abstrak?: string;
    tautanDokumen?: {
      label?: string;
      url?: string;
    };
    pembimbing?: OrangPenting[];
    penguji?: OrangPenting[];
  };
  foto?: {
    utama?: string;
    captionUtama?: string;
    tambahan?: FotoTambahan[];
  };
  catatan?: {
    dressCode?: string;
    catatanTamu?: string;
    aturanRuanganSidang?: string;
  };
  amplopDigital?: {
    aktif: boolean;
    catatan?: string;
    rekening?: RekeningAmplop[];
  };
  musik?: {
    judul?: string;
    url?: string;
  };
  dashboard?: {
    kodeAkses: string;
    daftarTamuAwal?: TamuAwal[];
    checklistAwal?: ChecklistAwal[];
  };
}

const registry = daftarAcaraRaw as Record<string, AcaraData>;

export function getAllEvents(): { slug: string; data: AcaraData }[] {
  return Object.entries(registry).map(([slug, data]) => ({ slug, data }));
}

export function getEventBySlug(slug: string): AcaraData | null {
  const clean = slug.trim().toLowerCase();
  return registry[clean] ?? null;
}

export function hasText(value?: string | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function getJenisAcaraMeta(jenis: JenisAcaraType) {
  switch (jenis) {
    case "wisuda":
      return {
        label: "Undangan Wisuda",
        badge: "Wisuda",
        pembukaDefault:
          "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan berbagi kebahagiaan dalam momen kelulusan ini. Doa serta kehadiran Anda akan sangat berarti bagi kami.",
        labelJudulKarya: "",
      };
    case "sempro":
      return {
        label: "Undangan Seminar Proposal",
        badge: "Seminar Proposal",
        pembukaDefault:
          "Dengan hormat, saya mengundang Bapak/Ibu/Saudara/i untuk menghadiri Seminar Proposal penelitian saya. Kehadiran dan dukungan Anda menjadi penyemangat dalam langkah awal penelitian ini.",
        labelJudulKarya: "Judul Proposal",
      };
    case "semhas":
      return {
        label: "Undangan Seminar Hasil",
        badge: "Seminar Hasil",
        pembukaDefault:
          "Dengan hormat, saya mengundang Bapak/Ibu/Saudara/i untuk menghadiri Seminar Hasil penelitian saya. Terima kasih atas doa dan dukungan yang telah diberikan hingga tahap ini.",
        labelJudulKarya: "Judul Hasil Penelitian",
      };
    case "sidang":
      return {
        label: "Undangan Sidang Akhir",
        badge: "Sidang Akhir",
        pembukaDefault:
          "Dengan penuh rasa syukur dan hormat, saya mengundang Bapak/Ibu/Saudara/i untuk menghadiri Sidang Akhir saya. Kehadiran dan doa Anda sangat berarti dalam menyelesaikan tahap akhir studi ini.",
        labelJudulKarya: "Judul Tugas Akhir / Skripsi",
      };
  }
}

export function getDisplayOwnerName(data: AcaraData): string {
  const nama = data.pemilik?.nama?.trim() || "Pemilik Acara";
  if (data.jenisAcara === "wisuda" && hasText(data.pemilik?.gelar)) {
    return `${nama}, ${data.pemilik.gelar.trim()}`;
  }
  return nama;
}
