"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
} from "lucide-react";
import type { JenisAcaraType, PaketType } from "@/lib/event-config";
import type { ThemeKey } from "@/lib/themes";

interface RedeemBuilderViewProps {
  isLocalMode: boolean;
}

export default function RedeemBuilderView({
  isLocalMode,
}: RedeemBuilderViewProps) {
  // Step 1: License verification
  const [licenseCode, setLicenseCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [verifiedPaket, setVerifiedPaket] = useState<PaketType | null>(null);

  // Step 2: Event builder fields
  const [slug, setSlug] = useState("");
  const [jenisAcara, setJenisAcara] = useState<JenisAcaraType>("wisuda");
  const [tema, setTema] = useState<ThemeKey>("terang-resmi");
  const [nama, setNama] = useState("");
  const [gelar, setGelar] = useState("");
  const [nim, setNim] = useState("");
  const [kampus, setKampus] = useState("");
  const [fakultas, setFakultas] = useState("");
  const [jurusan, setJurusan] = useState("");

  const [tanggalTeks, setTanggalTeks] = useState("");
  const [tanggalLocal, setTanggalLocal] = useState("2026-12-20T09:00");
  const [jam, setJam] = useState("");
  const [sesiWisuda, setSesiWisuda] = useState("");
  const [tempat, setTempat] = useState("");
  const [ruangSidang, setRuangSidang] = useState("");
  const [linkRuangOnline, setLinkRuangOnline] = useState("");
  const [alamat, setAlamat] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  const [judulProposal, setJudulProposal] = useState("");
  const [judulPenelitian, setJudulPenelitian] = useState("");
  const [abstrak, setAbstrak] = useState("");
  const [labelDokumen, setLabelDokumen] = useState("");
  const [urlDokumen, setUrlDokumen] = useState("");
  const [pembimbing, setPembimbing] = useState("");
  const [penguji, setPenguji] = useState("");

  const [fotoUtama, setFotoUtama] = useState("");
  const [captionFotoUtama, setCaptionFotoUtama] = useState("");
  const [dressCode, setDressCode] = useState("");
  const [catatanTamu, setCatatanTamu] = useState("");
  const [aturanRuanganSidang, setAturanRuanganSidang] = useState("");

  const [amplopAktif, setAmplopAktif] = useState(false);
  const [amplopCatatan, setAmplopCatatan] = useState("");
  const [amplopRekening, setAmplopRekening] = useState("");
  const [musikJudul, setMusikJudul] = useState("");
  const [musikUrl, setMusikUrl] = useState("");
  const [kodeAkses, setKodeAkses] = useState("123456");

  // Submit & result state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdResult, setCreatedResult] = useState<{
    slug: string;
    paket: PaketType;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleVerifyLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError("");
    if (!licenseCode.trim()) {
      setVerifyError("Mohon masukkan kode lisensi dari Lynk.id.");
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/license/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: licenseCode.trim() }),
      });
      const body = (await res.json()) as {
        valid?: boolean;
        paket?: PaketType;
        error?: string;
      };
      if (!res.ok || !body.valid || !body.paket) {
        setVerifyError(body.error || "Kode lisensi tidak valid.");
        return;
      }
      setVerifiedPaket(body.paket);
    } catch {
      setVerifyError("Gagal memeriksa kode lisensi. Coba lagi.");
    } finally {
      setVerifying(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!slug.trim()) {
      setSubmitError("Nama link undangan (slug) wajib diisi.");
      return;
    }
    if (!nama.trim()) {
      setSubmitError("Nama pemilik acara wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/license/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: licenseCode.trim(),
          slug: slug.trim(),
          jenisAcara,
          tema,
          nama,
          gelar,
          nim,
          kampus,
          fakultas,
          jurusan,
          tanggalTeks,
          tanggalISO: tanggalLocal ? `${tanggalLocal}:00+07:00` : "",
          jam,
          sesiWisuda,
          tempat,
          ruangSidang,
          linkRuangOnline,
          alamat,
          googleMapsUrl,
          judulProposal,
          judulPenelitian,
          abstrak,
          labelDokumen,
          urlDokumen,
          pembimbing,
          penguji,
          fotoUtama,
          captionFotoUtama,
          dressCode,
          catatanTamu,
          aturanRuanganSidang,
          amplopAktif,
          amplopCatatan,
          amplopRekening,
          musikJudul,
          musikUrl,
          kodeAkses,
        }),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        slug?: string;
        paket?: PaketType;
        error?: string;
      };
      if (!res.ok || !body.ok || !body.slug || !body.paket) {
        setSubmitError(body.error || "Gagal membuat undangan.");
        return;
      }
      setCreatedResult({ slug: body.slug, paket: body.paket });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const isAcademic = jenisAcara !== "wisuda";
  const isSemhasOrSidang = jenisAcara === "semhas" || jenisAcara === "sidang";

  // =========================================================================
  // LAYAR SUKSES SETELAH UNDANGAN AKTIF
  // =========================================================================
  if (createdResult) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const inviteUrl = `${origin}/${createdResult.slug}`;
    const dashboardUrl = `${origin}/${createdResult.slug}/dashboard`;

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(inviteUrl);
      } catch {
        // Abaikan
      }
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    };

    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-12">
        <div className="stationery-sheet border-y px-6 py-9 text-center sm:px-9">
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border"
            style={{
              borderColor: "var(--success)",
              backgroundColor: "var(--success-soft)",
              color: "var(--success)",
            }}
          >
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="micro-label mt-5">Lisensi Berhasil Diaktifkan</p>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            Undangan Anda Sudah Aktif
          </h1>
          <p
            className="mt-2 text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Simpan tautan di bawah ini. Tambahkan{" "}
            <code>?to=Nama+Tamu</code> di akhir link untuk menyebut nama tamu
            secara otomatis.
          </p>

          <div
            className="mt-6 border p-4 text-left"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border)",
            }}
          >
            <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: "var(--text-muted)" }}>
              Link Undangan Anda
            </p>
            <p className="mt-1 break-all font-mono text-sm font-semibold">
              {inviteUrl}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Link
                href={`/${createdResult.slug}?to=Tamu+Undangan`}
                className="btn-editorial-primary inline-flex flex-1 items-center justify-center gap-1.5 px-4"
              >
                <span>Buka Undangan</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-editorial-outline inline-flex cursor-pointer items-center justify-center gap-1.5 px-4"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {createdResult.paket === "plus" && (
            <div
              className="mt-4 border p-4 text-left"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border)",
              }}
            >
              <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: "var(--gold)" }}>
                Dashboard Pemilik (Paket Plus)
              </p>
              <p className="mt-1 break-all font-mono text-xs">{dashboardUrl}</p>
              <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                Kode Akses: <strong>{kodeAkses || "123456"}</strong>
              </p>
              <Link
                href={`/${createdResult.slug}/dashboard`}
                className="btn-editorial-outline mt-3 inline-flex w-full items-center justify-center gap-1.5 px-4"
              >
                <span>Buka Dashboard Tamu</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 pb-16 sm:px-6 sm:py-12">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--text-muted)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Katalog Demo</span>
        </Link>
      </div>

      <div className="stationery-sheet border-y px-5 py-8 sm:px-9 sm:py-10">
        <header className="text-center">
          <p className="micro-label">Aktivasi Kode Lisensi Lynk.id</p>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            Buat Undangan Digital Anda
          </h1>
          <p
            className="mx-auto mt-2 max-w-md text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Masukkan kode lisensi yang Anda terima setelah checkout di Lynk.id,
            lalu isi detail acara agar link undangan langsung aktif.
          </p>
        </header>

        {/* LANGKAH 1: VERIFIKASI KODE LISENSI */}
        {!verifiedPaket ? (
          <form
            onSubmit={handleVerifyLicense}
            className="mx-auto mt-8 max-w-md space-y-4"
            noValidate
          >
            <div
              className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase"
              style={{ color: "var(--text-muted)" }}
            >
              <KeyRound className="h-4 w-4" style={{ color: "var(--gold)" }} />
              <span>Langkah 1 — Kode Lisensi</span>
            </div>

            <input
              type="text"
              value={licenseCode}
              onChange={(e) => setLicenseCode(e.target.value)}
              placeholder="Contoh: PLUS-XXXX-XXXX"
              className="field-input font-mono uppercase tracking-wider"
              autoFocus
            />

            {verifyError && (
              <p
                className="border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--danger-soft)",
                  borderColor: "var(--danger)",
                  color: "var(--danger)",
                }}
                role="alert"
              >
                {verifyError}
              </p>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="btn-editorial-primary w-full cursor-pointer px-5"
            >
              {verifying ? "Memeriksa Kode..." : "Verifikasi Kode Lisensi"}
            </button>

            <p
              className="pt-1 text-center text-xs leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Kode lisensi bermasalah atau belum menerima kode setelah order?{" "}
              <a
                href="https://wa.me/6285935308118?text=Halo%20kak%2C%20saya%20butuh%20bantuan%20aktivasi%20kode%20lisensi%20Undangan%20Kampus."
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4"
                style={{ color: "var(--accent)" }}
              >
                Hubungi WhatsApp Admin (0859-3530-8118)
              </a>
            </p>

            {isLocalMode && (
              <div
                className="mt-4 border p-3.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  Mode Uji Coba Lokal
                </p>
                <p className="mt-1">
                  Gunakan kode contoh <code>DEMO-BIASA-01</code> (Paket Biasa)
                  atau <code>DEMO-PLUS-01</code> (Paket Plus) untuk mencoba alur
                  aktivasi tanpa Google Sheets.
                </p>
              </div>
            )}
          </form>
        ) : (
          /* LANGKAH 2: FORMULIR DATA ACARA */
          <form onSubmit={handleRedeem} className="mt-8 space-y-6" noValidate>
            <div
              className="flex flex-wrap items-center justify-between gap-2 border px-4 py-3 text-xs"
              style={{
                backgroundColor: "var(--success-soft)",
                borderColor: "var(--border)",
                color: "var(--success)",
              }}
            >
              <span>
                Kode <strong>{licenseCode.trim().toUpperCase()}</strong> valid ·{" "}
                <strong>
                  Paket {verifiedPaket === "plus" ? "Plus" : "Biasa"}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setVerifiedPaket(null)}
                className="cursor-pointer underline underline-offset-4"
              >
                Ganti Kode
              </button>
            </div>

            {/* Pengaturan Dasar */}
            <div className="space-y-3.5">
              <p className="micro-label">1. Link, Jenis Acara &amp; Tema</p>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Nama Link Undangan{" "}
                  <span style={{ color: "var(--danger)" }}>*</span>
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="contoh: budi-wisuda (nanti jadi /budi-wisuda)"
                  className="field-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Jenis Acara
                  </label>
                  <select
                    value={jenisAcara}
                    onChange={(e) =>
                      setJenisAcara(e.target.value as JenisAcaraType)
                    }
                    className="field-input"
                  >
                    <option value="wisuda">Wisuda</option>
                    <option value="sempro">Seminar Proposal (Sempro)</option>
                    <option value="semhas">Seminar Hasil (Semhas)</option>
                    <option value="sidang">Sidang Akhir</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Tema Tampilan
                  </label>
                  <select
                    value={tema}
                    onChange={(e) => setTema(e.target.value as ThemeKey)}
                    className="field-input"
                  >
                    <option value="terang-resmi">Ivory Classic (Putih Gading &amp; Navy)</option>
                    <option value="gelap-resmi">Midnight Gold (Hitam Pekat &amp; Emas)</option>
                    <option value="kampus-hangat">Almamater Maroon (Krem Linen &amp; Marun)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Identitas Pemilik */}
            <div
              className="space-y-3.5 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="micro-label">2. Identitas Pemilik Acara</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Nama Lengkap <span style={{ color: "var(--danger)" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Budi Pratama"
                    className="field-input"
                    required
                  />
                </div>
                {jenisAcara === "wisuda" ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Gelar (Opsional)
                    </label>
                    <input
                      type="text"
                      value={gelar}
                      onChange={(e) => setGelar(e.target.value)}
                      placeholder="Contoh: S.Kom."
                      className="field-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      NIM (Opsional)
                    </label>
                    <input
                      type="text"
                      value={nim}
                      onChange={(e) => setNim(e.target.value)}
                      placeholder="Contoh: 2022010001"
                      className="field-input"
                    />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Kampus / Universitas
                  </label>
                  <input
                    type="text"
                    value={kampus}
                    onChange={(e) => setKampus(e.target.value)}
                    placeholder="Universitas Contoh"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Jurusan / Program Studi
                  </label>
                  <input
                    type="text"
                    value={jurusan}
                    onChange={(e) => setJurusan(e.target.value)}
                    placeholder="Teknik Informatika"
                    className="field-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">
                    Fakultas (Opsional)
                  </label>
                  <input
                    type="text"
                    value={fakultas}
                    onChange={(e) => setFakultas(e.target.value)}
                    placeholder="Fakultas Ilmu Komputer"
                    className="field-input"
                  />
                </div>
              </div>
            </div>

            {/* Detail Waktu & Lokasi */}
            <div
              className="space-y-3.5 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="micro-label">3. Waktu &amp; Lokasi Acara</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Tanggal Acara (Teks)
                  </label>
                  <input
                    type="text"
                    value={tanggalTeks}
                    onChange={(e) => setTanggalTeks(e.target.value)}
                    placeholder="Minggu, 20 Desember 2026"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Jam Acara
                  </label>
                  <input
                    type="text"
                    value={jam}
                    onChange={(e) => setJam(e.target.value)}
                    placeholder="09.00 – 11.30 WIB"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Tanggal &amp; Jam Hitung Mundur
                  </label>
                  <input
                    type="datetime-local"
                    value={tanggalLocal}
                    onChange={(e) => setTanggalLocal(e.target.value)}
                    className="field-input text-xs"
                  />
                </div>
                {jenisAcara === "wisuda" ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Jadwal Sesi Wisuda (Opsional)
                    </label>
                    <input
                      type="text"
                      value={sesiWisuda}
                      onChange={(e) => setSesiWisuda(e.target.value)}
                      placeholder="Sesi I (Pagi)"
                      className="field-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Ruang Sidang
                    </label>
                    <input
                      type="text"
                      value={ruangSidang}
                      onChange={(e) => setRuangSidang(e.target.value)}
                      placeholder="Ruang Sidang 204"
                      className="field-input"
                    />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Nama Tempat / Gedung
                  </label>
                  <input
                    type="text"
                    value={tempat}
                    onChange={(e) => setTempat(e.target.value)}
                    placeholder="Auditorium Gedung Rektorat"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Link Google Maps (Opsional)
                  </label>
                  <input
                    type="url"
                    value={googleMapsUrl}
                    onChange={(e) => setGoogleMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="field-input"
                  />
                </div>
                {isAcademic && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold">
                      Link Ruang Online (Opsional)
                    </label>
                    <input
                      type="url"
                      value={linkRuangOnline}
                      onChange={(e) => setLinkRuangOnline(e.target.value)}
                      placeholder="https://meet.google.com/..."
                      className="field-input"
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">
                    Alamat Lengkap
                  </label>
                  <input
                    type="text"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Jl. Contoh Pendidikan No. 10, Kota Contoh"
                    className="field-input"
                  />
                </div>
              </div>
            </div>

            {/* Akademik (khusus sempro, semhas, sidang) */}
            {isAcademic && (
              <div
                className="space-y-3.5 border-t pt-5"
                style={{ borderColor: "var(--hairline)" }}
              >
                <p className="micro-label">4. Detail Akademik</p>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {jenisAcara === "sempro"
                      ? "Judul Proposal"
                      : "Judul Hasil Penelitian / Skripsi"}
                  </label>
                  <textarea
                    rows={2}
                    value={
                      jenisAcara === "sempro" ? judulProposal : judulPenelitian
                    }
                    onChange={(e) =>
                      jenisAcara === "sempro"
                        ? setJudulProposal(e.target.value)
                        : setJudulPenelitian(e.target.value)
                    }
                    className="field-input min-h-[70px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Abstrak Singkat (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={abstrak}
                    onChange={(e) => setAbstrak(e.target.value)}
                    className="field-input min-h-[70px]"
                  />
                </div>
                {isSemhasOrSidang && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Label Tautan Dokumen (Opsional)
                      </label>
                      <input
                        type="text"
                        value={labelDokumen}
                        onChange={(e) => setLabelDokumen(e.target.value)}
                        placeholder="Lihat Slide Presentasi"
                        className="field-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        URL File Presentasi / Hasil (Opsional)
                      </label>
                      <input
                        type="url"
                        value={urlDokumen}
                        onChange={(e) => setUrlDokumen(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        className="field-input"
                      />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Dosen Pembimbing (1 baris per dosen)
                    </label>
                    <textarea
                      rows={3}
                      value={pembimbing}
                      onChange={(e) => setPembimbing(e.target.value)}
                      placeholder={"Dosen Pembimbing I | Dr. Nama Satu\nDosen Pembimbing II | Nama Dua, M.T."}
                      className="field-input min-h-[82px] text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Dosen Penguji (1 baris per dosen)
                    </label>
                    <textarea
                      rows={3}
                      value={penguji}
                      onChange={(e) => setPenguji(e.target.value)}
                      placeholder={"Ketua Penguji | Prof. Nama\nDosen Penguji I | Dr. Nama"}
                      className="field-input min-h-[82px] text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Foto & Catatan */}
            <div
              className="space-y-3.5 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="micro-label">Foto &amp; Catatan Tambahan (Opsional)</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Link Foto Utama (Google Drive / URL)
                  </label>
                  <input
                    type="text"
                    value={fotoUtama}
                    onChange={(e) => setFotoUtama(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Keterangan Foto Utama
                  </label>
                  <input
                    type="text"
                    value={captionFotoUtama}
                    onChange={(e) => setCaptionFotoUtama(e.target.value)}
                    placeholder="Opsional"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Dress Code
                  </label>
                  <input
                    type="text"
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                    placeholder="Contoh: Batik / formal rapi"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Catatan Tamu
                  </label>
                  <input
                    type="text"
                    value={catatanTamu}
                    onChange={(e) => setCatatanTamu(e.target.value)}
                    placeholder="Mohon hadir 15 menit sebelumnya"
                    className="field-input"
                  />
                </div>
                {jenisAcara === "sidang" && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold">
                      Ketentuan Ruang Sidang (Boleh masuk / tunggu di luar)
                    </label>
                    <input
                      type="text"
                      value={aturanRuanganSidang}
                      onChange={(e) => setAturanRuanganSidang(e.target.value)}
                      placeholder="Tamu dimohon menunggu di area lobi selama ujian berlangsung"
                      className="field-input"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Amplop Digital */}
            <div
              className="space-y-3 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={amplopAktif}
                  onChange={(e) => setAmplopAktif(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Aktifkan Amplop Digital (Opsional)</span>
              </label>

              {amplopAktif && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={amplopCatatan}
                    onChange={(e) => setAmplopCatatan(e.target.value)}
                    placeholder="Catatan amplop (opsional)"
                    className="field-input"
                  />
                  <textarea
                    rows={2}
                    value={amplopRekening}
                    onChange={(e) => setAmplopRekening(e.target.value)}
                    placeholder={"Format 1 baris per rekening:\nBCA | 1234567890 | Nama Pemilik"}
                    className="field-input min-h-[76px] text-xs"
                  />
                </div>
              )}
            </div>

            {/* Lagu Latar Custom (Opsional) */}
            <div
              className="space-y-3 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="micro-label">Lagu Latar Custom (Opsional)</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Judul Lagu
                  </label>
                  <input
                    type="text"
                    value={musikJudul}
                    onChange={(e) => setMusikJudul(e.target.value)}
                    placeholder="Contoh: Instrumental Wisuda"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Link File MP3 / Google Drive
                  </label>
                  <input
                    type="text"
                    value={musikUrl}
                    onChange={(e) => setMusikUrl(e.target.value)}
                    placeholder="https://...mp3 atau link Google Drive"
                    className="field-input"
                  />
                </div>
              </div>
            </div>

            {/* Kode Akses Dashboard (khusus Paket Plus) */}
            {verifiedPaket === "plus" && (
              <div
                className="space-y-2 border-t pt-5"
                style={{ borderColor: "var(--hairline)" }}
              >
                <p className="micro-label">Kode Akses Dashboard (Paket Plus)</p>
                <input
                  type="text"
                  value={kodeAkses}
                  onChange={(e) => setKodeAkses(e.target.value)}
                  placeholder="Buat kode akses dashboard Anda"
                  className="field-input max-w-xs"
                />
              </div>
            )}

            {submitError && (
              <p
                className="border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--danger-soft)",
                  borderColor: "var(--danger)",
                  color: "var(--danger)",
                }}
                role="alert"
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial-primary w-full cursor-pointer px-5"
            >
              {submitting
                ? "Mengaktifkan Undangan..."
                : "Aktifkan Lisensi & Buat Undangan"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
