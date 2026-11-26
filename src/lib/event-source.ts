import {
  getAllEvents,
  getEventBySlug,
  type AcaraData,
  type JenisAcaraType,
  type PaketType,
} from "./event-config";
import type { ThemeKey } from "./themes";
import { getSheetsWebAppUrl } from "./data-layer/server-db";
import { sheetsGet } from "./data-layer/sheets-client";
import { getLocalCreatedEvent } from "./license-store";

interface SheetEventRow {
  slug?: string;
  paket?: string;
  jenis_acara?: string;
  tema?: string;
  nama?: string;
  gelar?: string;
  nim?: string;
  kampus?: string;
  fakultas?: string;
  jurusan?: string;
  pembuka?: string;
  tanggal_iso?: string;
  tanggal_teks?: string;
  jam?: string;
  sesi_wisuda?: string;
  tempat?: string;
  ruang_sidang?: string;
  link_ruang_online?: string;
  alamat?: string;
  google_maps_url?: string;
  judul_proposal?: string;
  judul_penelitian?: string;
  abstrak?: string;
  label_dokumen?: string;
  url_dokumen?: string;
  pembimbing?: string; // Format per baris: "Dosen Pembimbing I | Dr. Nama"
  penguji?: string; // Format per baris: "Ketua Penguji | Prof. Nama"
  foto_utama?: string;
  caption_foto_utama?: string;
  foto_tambahan?: string; // Format per baris: "https://link-foto | Caption opsional"
  dress_code?: string;
  catatan_tamu?: string;
  aturan_ruangan_sidang?: string;
  amplop_aktif?: string | boolean;
  amplop_catatan?: string;
  amplop_rekening?: string; // Format per baris: "BCA | 1234567890 | Atas Nama"
  musik_judul?: string;
  musik_url?: string;
  kode_akses?: string;
}

function parseLines(raw?: string): string[] {
  if (!raw || typeof raw !== "string") return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parsePeople(raw?: string) {
  return parseLines(raw).map((line) => {
    const [left, right] = line.split("|").map((s) => s.trim());
    if (right) return { peran: left, nama: right };
    return { peran: "", nama: left };
  });
}

function parseExtraPhotos(raw?: string) {
  return parseLines(raw).map((line) => {
    const [src, caption] = line.split("|").map((s) => s.trim());
    return { src, caption: caption || "" };
  });
}

function parseRekening(raw?: string) {
  return parseLines(raw)
    .map((line) => {
      const [bank, nomor, atasNama] = line.split("|").map((s) => s.trim());
      return {
        bank: bank || "",
        nomor: nomor || "",
        atasNama: atasNama || "",
      };
    })
    .filter((r) => r.bank && r.nomor);
}

function mapSheetRowToAcara(row: SheetEventRow): AcaraData {
  const paket: PaketType =
    String(row.paket ?? "").toLowerCase().trim() === "plus" ? "plus" : "biasa";
  const rawJenis = String(row.jenis_acara ?? "").toLowerCase().trim();
  const jenisAcara: JenisAcaraType = (
    ["wisuda", "sempro", "semhas", "sidang"].includes(rawJenis)
      ? rawJenis
      : "wisuda"
  ) as JenisAcaraType;
  const rawTema = String(row.tema ?? "").toLowerCase().trim();
  const tema: ThemeKey = (
    ["terang-resmi", "gelap-resmi", "kampus-hangat"].includes(rawTema)
      ? rawTema
      : "terang-resmi"
  ) as ThemeKey;

  const amplopFlag =
    row.amplop_aktif === true ||
    ["true", "ya", "yes", "aktif", "1"].includes(
      String(row.amplop_aktif ?? "").toLowerCase().trim()
    );

  return {
    paket,
    jenisAcara,
    tema,
    pemilik: {
      nama: String(row.nama ?? "").trim() || "Pemilik Acara",
      gelar: String(row.gelar ?? "").trim(),
      nim: String(row.nim ?? "").trim(),
      kampus: String(row.kampus ?? "").trim(),
      fakultas: String(row.fakultas ?? "").trim(),
      jurusan: String(row.jurusan ?? "").trim(),
    },
    pembuka: String(row.pembuka ?? "").trim(),
    detail: {
      tanggalISO: String(row.tanggal_iso ?? "").trim(),
      tanggalTeks: String(row.tanggal_teks ?? "").trim(),
      jam: String(row.jam ?? "").trim(),
      sesiWisuda: String(row.sesi_wisuda ?? "").trim(),
      tempat: String(row.tempat ?? "").trim(),
      ruangSidang: String(row.ruang_sidang ?? "").trim(),
      linkRuangOnline: String(row.link_ruang_online ?? "").trim(),
      alamat: String(row.alamat ?? "").trim(),
      googleMapsUrl: String(row.google_maps_url ?? "").trim(),
    },
    akademik: {
      judulProposal: String(row.judul_proposal ?? "").trim(),
      judulPenelitian: String(row.judul_penelitian ?? "").trim(),
      abstrak: String(row.abstrak ?? "").trim(),
      tautanDokumen: {
        label: String(row.label_dokumen ?? "").trim(),
        url: String(row.url_dokumen ?? "").trim(),
      },
      pembimbing: parsePeople(row.pembimbing),
      penguji: parsePeople(row.penguji),
    },
    foto: {
      utama: String(row.foto_utama ?? "").trim(),
      captionUtama: String(row.caption_foto_utama ?? "").trim(),
      tambahan: parseExtraPhotos(row.foto_tambahan),
    },
    catatan: {
      dressCode: String(row.dress_code ?? "").trim(),
      catatanTamu: String(row.catatan_tamu ?? "").trim(),
      aturanRuanganSidang: String(row.aturan_ruangan_sidang ?? "").trim(),
    },
    amplopDigital: {
      aktif: amplopFlag,
      catatan: String(row.amplop_catatan ?? "").trim(),
      rekening: parseRekening(row.amplop_rekening),
    },
    musik: {
      judul: String(row.musik_judul ?? "").trim(),
      url: String(row.musik_url ?? "").trim(),
    },
    dashboard: {
      kodeAkses: String(row.kode_akses ?? "").trim() || "123456",
      daftarTamuAwal: [],
      checklistAwal: [
        { id: "cek-1", teks: "Cetak daftar nama tamu", selesai: false },
        { id: "cek-2", teks: "Siapkan pakaian dan perlengkapan", selesai: false },
        { id: "cek-3", teks: "Cek lokasi acara", selesai: false },
        { id: "cek-4", teks: "Hubungi keluarga dan tamu utama", selesai: false },
      ],
    },
  };
}

/**
 * Ambil data acara berdasarkan slug.
 * - Jika GOOGLE_SHEETS_WEBAPP_URL diset, cari di Google Sheets terlebih dahulu.
 * - Jika tidak ketemu di Sheets atau berjalan di lokal, fallback ke data lokal (`data/acara/*.js`).
 */
export async function loadEventBySlug(slug: string): Promise<AcaraData | null> {
  const cleanSlug = slug.trim().toLowerCase();

  if (getSheetsWebAppUrl()) {
    try {
      const row = await sheetsGet<SheetEventRow | null>("acara", {
        slug: cleanSlug,
      });
      if (row && row.slug) {
        return mapSheetRowToAcara(row);
      }
    } catch {
      // Fallback ke data lokal jika Sheets sementara tidak terjangkau
    }
  }

  const localCreated = getLocalCreatedEvent(cleanSlug);
  if (localCreated) {
    return localCreated;
  }

  return getEventBySlug(cleanSlug);
}

/**
 * Ambil semua acara untuk halaman katalog demo (`/`).
 */
export async function loadAllEvents(): Promise<
  { slug: string; data: AcaraData }[]
> {
  const localEvents = getAllEvents();

  if (!getSheetsWebAppUrl()) {
    return localEvents;
  }

  try {
    const rows = await sheetsGet<SheetEventRow[]>("acara");
    if (Array.isArray(rows) && rows.length > 0) {
      const sheetEvents = rows
        .filter((r) => Boolean(r.slug?.trim()))
        .map((r) => ({
          slug: String(r.slug).trim().toLowerCase(),
          data: mapSheetRowToAcara(r),
        }));
      return sheetEvents;
    }
  } catch {
    // Fallback ke katalog contoh lokal
  }

  return localEvents;
}
