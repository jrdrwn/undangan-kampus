import { NextRequest, NextResponse } from "next/server";
import { getEventBySlug, type AcaraData, type JenisAcaraType } from "@/lib/event-config";
import type { ThemeKey } from "@/lib/themes";
import { getSheetsWebAppUrl } from "@/lib/data-layer/server-db";
import { sheetsPost } from "@/lib/data-layer/sheets-client";
import { redeemLocalLicense, verifyLocalLicense } from "@/lib/license-store";

const RESERVED_SLUGS = new Set([
  "api",
  "buat",
  "dashboard",
  "admin",
  "login",
  "_next",
  "images",
  "favicon.ico",
]);

function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function parsePeopleLines(raw?: string) {
  if (!raw || typeof raw !== "string") return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [left, right] = line.split("|").map((s) => s.trim());
      return right ? { peran: left, nama: right } : { peran: "", nama: left };
    });
}

function parseRekeningLines(raw?: string) {
  if (!raw || typeof raw !== "string") return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [bank, nomor, atasNama] = line.split("|").map((s) => s.trim());
      return { bank: bank || "", nomor: nomor || "", atasNama: atasNama || "" };
    })
    .filter((r) => r.bank && r.nomor);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim().toUpperCase();
    const slug = sanitizeSlug(String(body.slug ?? ""));
    const nama = String(body.nama ?? "").trim();

    if (!code) {
      return NextResponse.json(
        { error: "Kode lisensi wajib diisi." },
        { status: 400 }
      );
    }
    if (!slug || slug.length < 3) {
      return NextResponse.json(
        { error: "Nama link (slug) minimal 3 karakter (huruf kecil, angka, atau tanda hubung)." },
        { status: 400 }
      );
    }
    if (RESERVED_SLUGS.has(slug) || getEventBySlug(slug)) {
      return NextResponse.json(
        { error: `Nama link /${slug} sudah digunakan. Silakan pilih nama lain.` },
        { status: 400 }
      );
    }
    if (!nama) {
      return NextResponse.json(
        { error: "Nama pemilik acara wajib diisi." },
        { status: 400 }
      );
    }

    const rawJenis = String(body.jenisAcara ?? "wisuda").trim();
    const jenisAcara: JenisAcaraType = (
      ["wisuda", "sempro", "semhas", "sidang"].includes(rawJenis)
        ? rawJenis
        : "wisuda"
    ) as JenisAcaraType;

    const rawTema = String(body.tema ?? "terang-resmi").trim();
    const tema: ThemeKey = (
      ["terang-resmi", "gelap-resmi", "kampus-hangat"].includes(rawTema)
        ? rawTema
        : "terang-resmi"
    ) as ThemeKey;

    const amplopAktif = Boolean(body.amplopAktif);
    const kodeAkses = String(body.kodeAkses ?? "").trim() || "123456";

    if (getSheetsWebAppUrl()) {
      const sheetPayload = {
        code,
        slug,
        jenis_acara: jenisAcara,
        tema,
        nama,
        gelar: String(body.gelar ?? "").trim(),
        nim: String(body.nim ?? "").trim(),
        kampus: String(body.kampus ?? "").trim(),
        fakultas: String(body.fakultas ?? "").trim(),
        jurusan: String(body.jurusan ?? "").trim(),
        pembuka: String(body.pembuka ?? "").trim(),
        tanggal_iso: String(body.tanggalISO ?? "").trim(),
        tanggal_teks: String(body.tanggalTeks ?? "").trim(),
        jam: String(body.jam ?? "").trim(),
        sesi_wisuda: String(body.sesiWisuda ?? "").trim(),
        tempat: String(body.tempat ?? "").trim(),
        ruang_sidang: String(body.ruangSidang ?? "").trim(),
        link_ruang_online: String(body.linkRuangOnline ?? "").trim(),
        alamat: String(body.alamat ?? "").trim(),
        google_maps_url: String(body.googleMapsUrl ?? "").trim(),
        judul_proposal: String(body.judulProposal ?? "").trim(),
        judul_penelitian: String(body.judulPenelitian ?? "").trim(),
        abstrak: String(body.abstrak ?? "").trim(),
        label_dokumen: String(body.labelDokumen ?? "").trim(),
        url_dokumen: String(body.urlDokumen ?? "").trim(),
        pembimbing: String(body.pembimbing ?? "").trim(),
        penguji: String(body.penguji ?? "").trim(),
        foto_utama: String(body.fotoUtama ?? "").trim(),
        caption_foto_utama: String(body.captionFotoUtama ?? "").trim(),
        foto_tambahan: String(body.fotoTambahan ?? "").trim(),
        dress_code: String(body.dressCode ?? "").trim(),
        catatan_tamu: String(body.catatanTamu ?? "").trim(),
        aturan_ruangan_sidang: String(body.aturanRuanganSidang ?? "").trim(),
        amplop_aktif: amplopAktif ? "true" : "false",
        amplop_catatan: String(body.amplopCatatan ?? "").trim(),
        amplop_rekening: String(body.amplopRekening ?? "").trim(),
        musik_judul: String(body.musikJudul ?? "").trim(),
        musik_url: String(body.musikUrl ?? "").trim(),
        kode_akses: kodeAkses,
      };

      const res = await sheetsPost<{ slug: string; paket: "biasa" | "plus" }>(
        "license_redeem",
        "create",
        sheetPayload
      );
      return NextResponse.json({
        ok: true,
        slug: res.slug || slug,
        paket: res.paket,
      });
    }

    // Mode lokal: validasi & simpan ke data/.local-store.json
    const check = verifyLocalLicense(code);
    if (!check.valid || !check.paket) {
      return NextResponse.json(
        { error: check.error || "Kode lisensi tidak valid." },
        { status: 400 }
      );
    }

    const acaraData: AcaraData = {
      paket: check.paket,
      jenisAcara,
      tema,
      pemilik: {
        nama,
        gelar: String(body.gelar ?? "").trim(),
        nim: String(body.nim ?? "").trim(),
        kampus: String(body.kampus ?? "").trim(),
        fakultas: String(body.fakultas ?? "").trim(),
        jurusan: String(body.jurusan ?? "").trim(),
      },
      pembuka: String(body.pembuka ?? "").trim(),
      detail: {
        tanggalISO: String(body.tanggalISO ?? "").trim(),
        tanggalTeks: String(body.tanggalTeks ?? "").trim(),
        jam: String(body.jam ?? "").trim(),
        sesiWisuda: String(body.sesiWisuda ?? "").trim(),
        tempat: String(body.tempat ?? "").trim(),
        ruangSidang: String(body.ruangSidang ?? "").trim(),
        linkRuangOnline: String(body.linkRuangOnline ?? "").trim(),
        alamat: String(body.alamat ?? "").trim(),
        googleMapsUrl: String(body.googleMapsUrl ?? "").trim(),
      },
      akademik: {
        judulProposal: String(body.judulProposal ?? "").trim(),
        judulPenelitian: String(body.judulPenelitian ?? "").trim(),
        abstrak: String(body.abstrak ?? "").trim(),
        tautanDokumen: {
          label: String(body.labelDokumen ?? "").trim(),
          url: String(body.urlDokumen ?? "").trim(),
        },
        pembimbing: parsePeopleLines(body.pembimbing),
        penguji: parsePeopleLines(body.penguji),
      },
      foto: {
        utama: String(body.fotoUtama ?? "").trim() || "foto-utama.svg",
        captionUtama: String(body.captionFotoUtama ?? "").trim(),
        tambahan: [],
      },
      catatan: {
        dressCode: String(body.dressCode ?? "").trim(),
        catatanTamu: String(body.catatanTamu ?? "").trim(),
        aturanRuanganSidang: String(body.aturanRuanganSidang ?? "").trim(),
      },
      amplopDigital: {
        aktif: amplopAktif,
        catatan: String(body.amplopCatatan ?? "").trim(),
        rekening: parseRekeningLines(body.amplopRekening),
      },
      musik: {
        judul: String(body.musikJudul ?? "").trim(),
        url: String(body.musikUrl ?? "").trim(),
      },
      dashboard: {
        kodeAkses,
        daftarTamuAwal: [],
        checklistAwal: [
          { id: "cek-1", teks: "Cetak daftar nama tamu", selesai: false },
          { id: "cek-2", teks: "Siapkan pakaian dan perlengkapan", selesai: false },
          { id: "cek-3", teks: "Cek lokasi acara", selesai: false },
          { id: "cek-4", teks: "Hubungi keluarga dan tamu utama", selesai: false },
        ],
      },
    };

    const saved = redeemLocalLicense(code, slug, acaraData);
    if (!saved.ok) {
      return NextResponse.json(
        { error: saved.error || "Gagal mengaktifkan lisensi." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      slug,
      paket: check.paket,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat membuat undangan.",
      },
      { status: 500 }
    );
  }
}
