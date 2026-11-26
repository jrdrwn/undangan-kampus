"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Disc3,
  Pause,
  Play,
  Share2,
} from "lucide-react";
import {
  type AcaraData,
  getDisplayOwnerName,
  getJenisAcaraMeta,
  hasText,
} from "@/lib/event-config";
import { getTheme } from "@/lib/themes";
import { resolveAudioUrl, resolveImageUrl } from "@/lib/media-layer";
import {
  getDataLayer,
  type AttendanceStatus,
  type StorageMode,
  type WishEntry,
} from "@/lib/data-layer";
import Countdown from "./Countdown";
import Reveal, { ScrollProgressBar } from "./Reveal";
import {
  ArtDecoCorners,
  ThemeCornerOrnaments,
  ThemeHeaderCrown,
  ThemeMonogramSeal,
  ThemeSectionDivider,
} from "./ThemeOrnaments";

interface InvitationViewProps {
  eventSlug: string;
  acara: AcaraData;
  guestNameFromUrl: string;
  storageMode: StorageMode;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (parts.length === 0) return "UK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function InvitationView({
  eventSlug,
  acara,
  guestNameFromUrl,
  storageMode,
}: InvitationViewProps) {
  const dataLayer = useMemo(
    () => getDataLayer(storageMode, eventSlug, acara),
    [storageMode, eventSlug, acara]
  );
  const theme = getTheme(acara.tema);
  const meta = getJenisAcaraMeta(acara.jenisAcara);
  const displayName = getDisplayOwnerName(acara);
  const initials = getInitials(acara.pemilik.nama);
  const invitedGuest = hasText(guestNameFromUrl)
    ? guestNameFromUrl.trim()
    : "Tamu Undangan";

  const [isOpened, setIsOpened] = useState(false);
  const [isUnsealing, setIsUnsealing] = useState(false);

  // Audio / lagu custom state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrl = resolveAudioUrl(acara.musik?.url);
  const [isPlaying, setIsPlaying] = useState(false);

  // RSVP state
  const [rsvpNama, setRsvpNama] = useState(
    hasText(guestNameFromUrl) ? guestNameFromUrl.trim() : ""
  );
  const [rsvpStatus, setRsvpStatus] = useState<AttendanceStatus>("hadir");
  const [rsvpJumlah, setRsvpJumlah] = useState(1);
  const [rsvpPesan, setRsvpPesan] = useState("");
  const [rsvpError, setRsvpError] = useState("");
  const [rsvpSuccess, setRsvpSuccess] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);

  // Ucapan state
  const [wishes, setWishes] = useState<WishEntry[]>([]);
  const [wishesLoading, setWishesLoading] = useState(true);
  const [wishNama, setWishNama] = useState(
    hasText(guestNameFromUrl) ? guestNameFromUrl.trim() : ""
  );
  const [wishText, setWishText] = useState("");
  const [wishError, setWishError] = useState("");
  const [wishSuccess, setWishSuccess] = useState("");
  const [wishSubmitting, setWishSubmitting] = useState(false);

  // Copy rekening feedback
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    dataLayer
      .getWishes(false)
      .then((list) => {
        if (active) setWishes(list);
      })
      .catch(() => {
        if (active) setWishes([]);
      })
      .finally(() => {
        if (active) setWishesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dataLayer]);

  const handleOpenInvitation = () => {
    setIsUnsealing(true);
    if (audioUrl && audioRef.current) {
      audioRef.current.volume = 0.55;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    window.setTimeout(() => {
      setIsOpened(true);
      setIsUnsealing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 360);
  };

  const handleToggleAudio = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError("");
    if (!rsvpNama.trim()) {
      setRsvpError("Mohon isi nama Anda terlebih dahulu.");
      return;
    }
    if (rsvpStatus === "hadir" && (rsvpJumlah < 1 || rsvpJumlah > 20)) {
      setRsvpError("Jumlah orang yang hadir harus antara 1 sampai 20.");
      return;
    }

    setRsvpSubmitting(true);
    try {
      await dataLayer.submitRsvp({
        nama: rsvpNama.trim(),
        jumlahOrang: rsvpStatus === "hadir" ? rsvpJumlah : 0,
        status: rsvpStatus,
        pesan: rsvpPesan.trim(),
      });
      setRsvpSuccess(true);
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim konfirmasi kehadiran. Silakan coba lagi."
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    setWishError("");
    setWishSuccess("");

    if (!wishNama.trim()) {
      setWishError("Mohon isi nama Anda terlebih dahulu.");
      return;
    }
    if (!wishText.trim()) {
      setWishError("Mohon tulis ucapan atau doa sebelum mengirim.");
      return;
    }

    setWishSubmitting(true);
    try {
      const created = await dataLayer.addWish({
        nama: wishNama.trim(),
        ucapan: wishText.trim(),
      });
      setWishes((prev) => [created, ...prev]);
      setWishText("");
      setWishSuccess("Terima kasih, ucapan Anda telah terkirim.");
    } catch (err) {
      setWishError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim ucapan. Silakan coba lagi."
      );
    } finally {
      setWishSubmitting(false);
    }
  };

  const handleCopyAccount = async (nomor: string, index: number) => {
    try {
      await navigator.clipboard.writeText(nomor);
    } catch {
      // Fallback jika clipboard dibatasi browser
    }
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleShareWhatsApp = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `Halo, berikut tautan ${meta.label} ${displayName}.${
      hasText(acara.detail.tanggalTeks)
        ? `\nTanggal: ${acara.detail.tanggalTeks}`
        : ""
    }\n\nBuka undangan di sini:\n${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Kondisi tampilan berdasarkan jenis acara & ketersediaan data
  const isAcademicEvent = acara.jenisAcara !== "wisuda";
  const isSemhasOrSidang =
    acara.jenisAcara === "semhas" || acara.jenisAcara === "sidang";

  const judulKarya =
    acara.jenisAcara === "sempro"
      ? acara.akademik?.judulProposal
      : isSemhasOrSidang
      ? acara.akademik?.judulPenelitian
      : "";

  const tempatUtama = isAcademicEvent
    ? hasText(acara.detail.ruangSidang)
      ? acara.detail.ruangSidang
      : acara.detail.tempat
    : acara.detail.tempat;

  const fotoUtamaUrl = resolveImageUrl(acara.foto?.utama, {
    width: 1200,
    quality: 82,
  });
  const fotoTambahanValid = (acara.foto?.tambahan ?? []).filter((f) =>
    hasText(f?.src)
  );
  const showPhotoSection = hasText(fotoUtamaUrl) || fotoTambahanValid.length > 0;

  const pembimbingValid = (acara.akademik?.pembimbing ?? []).filter(
    (p) => hasText(p?.nama)
  );
  const pengujiValid = (acara.akademik?.penguji ?? []).filter((p) =>
    hasText(p?.nama)
  );
  const showPeopleSection =
    isAcademicEvent && (pembimbingValid.length > 0 || pengujiValid.length > 0);

  const showDressCodeOrNotes =
    hasText(acara.catatan?.dressCode) ||
    hasText(acara.catatan?.catatanTamu) ||
    (acara.jenisAcara === "sidang" &&
      hasText(acara.catatan?.aturanRuanganSidang));

  const rekeningValid = (acara.amplopDigital?.rekening ?? []).filter(
    (r) => hasText(r?.bank) && hasText(r?.nomor)
  );
  const showAmplopSection =
    Boolean(acara.amplopDigital?.aktif) && rekeningValid.length > 0;

  const pembukaTeks = hasText(acara.pembuka)
    ? acara.pembuka
    : meta.pembukaDefault;

  // =========================================================================
  // 1. SAMPUL EDITORIAL — BERBEDA KARAKTER & BENTUK PER TEMA
  // =========================================================================
  const temaKey = theme.id;
  const bgTextureClass =
    temaKey === "gelap-resmi"
      ? "texture-deco"
      : temaKey === "kampus-hangat"
      ? "texture-linen"
      : "texture-cotton";

  const outerFrameClass =
    temaKey === "terang-resmi"
      ? "rounded-t-[11rem] rounded-b-xl"
      : temaKey === "kampus-hangat"
      ? "rounded-2xl"
      : "rounded-none";
  const innerFrameClass =
    temaKey === "terang-resmi"
      ? "rounded-t-[10.4rem] rounded-b-lg"
      : temaKey === "kampus-hangat"
      ? "rounded-xl border-dashed"
      : "rounded-none";

  return (
    <div style={theme.vars as React.CSSProperties}>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          preload="none"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {!isOpened ? (
        <main
          className={`flex min-h-[100svh] flex-col items-center justify-center p-4 sm:p-8 ${bgTextureClass}`}
          style={{
            backgroundColor: "var(--cover-bg)",
            color: "var(--cover-text)",
          }}
        >
          <div
            className={`relative flex min-h-[calc(100svh-2rem)] w-full max-w-[440px] flex-col justify-between border p-2.5 shadow-2xl sm:min-h-[680px] md:max-w-[500px] ${outerFrameClass} ${
              isUnsealing ? "cover-exit" : "animate-fade-up"
            }`}
            style={{
              backgroundColor: "var(--cover-surface)",
              borderColor: "var(--cover-hairline)",
            }}
          >
            <ThemeCornerOrnaments tema={temaKey} color="var(--cover-accent)" />

            {/* Inner frame with theme-distinct geometry */}
            <div
              className={`flex flex-1 flex-col justify-between border px-6 py-10 text-center sm:px-9 sm:py-12 ${innerFrameClass}`}
              style={{ borderColor: "var(--cover-hairline)" }}
            >
              {/* Top event label */}
              <div className="animate-fade-down flex items-center justify-center gap-3">
                <span
                  className="h-px w-6"
                  style={{ backgroundColor: "var(--cover-hairline)" }}
                />
                <p
                  className="text-[11px] font-semibold tracking-[0.24em] uppercase"
                  style={{ color: "var(--cover-accent)" }}
                >
                  {meta.label}
                </p>
                <span
                  className="h-px w-6"
                  style={{ backgroundColor: "var(--cover-hairline)" }}
                />
              </div>

              {/* Centerpiece seal + theme-specific typography */}
              <div className="my-8">
                <div className="animate-seal-in">
                  <ThemeMonogramSeal tema={temaKey} initials={initials} />
                </div>

                <h1
                  className={`animate-fade-up-delay-1 font-editorial mt-6 leading-[1.12] font-normal ${
                    temaKey === "gelap-resmi"
                      ? "text-[2rem] tracking-[0.06em] uppercase sm:text-[2.25rem]"
                      : temaKey === "kampus-hangat"
                      ? "text-[2.3rem] italic sm:text-[2.65rem]"
                      : "text-[2.25rem] sm:text-[2.6rem]"
                  }`}
                >
                  {displayName}
                </h1>

                {(hasText(acara.pemilik.jurusan) ||
                  hasText(acara.pemilik.kampus)) && (
                  <p
                    className="font-editorial mt-3 text-sm italic leading-relaxed"
                    style={{ color: "var(--cover-muted)" }}
                  >
                    {[acara.pemilik.jurusan, acara.pemilik.kampus]
                      .filter(hasText)
                      .join(" · ")}
                  </p>
                )}

                {hasText(acara.detail.tanggalTeks) && (
                  <div className="mt-6">
                    <span
                      className={`inline-block text-[11px] font-semibold tracking-[0.22em] uppercase ${
                        temaKey === "kampus-hangat"
                          ? "rounded-full border px-4 py-1.5"
                          : ""
                      }`}
                      style={{
                        color: "var(--cover-accent)",
                        borderColor: "var(--cover-hairline)",
                      }}
                    >
                      {acara.detail.tanggalTeks}
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom recipient plaque + CTA */}
              <div className="animate-fade-up-delay-2">
                <div
                  className="border-t border-b py-4"
                  style={{ borderColor: "var(--cover-hairline)" }}
                >
                  <p
                    className="text-[10px] font-semibold tracking-[0.22em] uppercase"
                    style={{ color: "var(--cover-muted)" }}
                  >
                    Kepada Yth.
                  </p>
                  <p className="font-editorial mt-1.5 text-xl font-normal">
                    {invitedGuest}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  disabled={isUnsealing}
                  className={`btn-sheen group mt-6 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 px-6 text-xs font-semibold tracking-[0.18em] uppercase transition-all duration-200 hover:opacity-95 active:scale-[0.98] ${
                    temaKey === "kampus-hangat"
                      ? "rounded-full"
                      : temaKey === "gelap-resmi"
                      ? "rounded-none"
                      : "rounded-sm"
                  }`}
                  style={{
                    backgroundColor: "var(--cover-btn-bg)",
                    color: "var(--cover-btn-text)",
                  }}
                >
                  <span>Buka Undangan</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* ISI UNDANGAN EDITORIAL (Continuous Stationery Broadsheet) */
        <div
          className={`min-h-screen sm:px-6 sm:py-8 md:py-12 ${bgTextureClass}`}
          style={{
            backgroundColor: "var(--bg-page)",
            color: "var(--text-primary)",
          }}
        >
          <ScrollProgressBar />

      {/* Tombol Pemutar Musik Mengambang (hanya tampil jika lagu diisi) */}
      {audioUrl && (
        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={isPlaying ? "Jeda lagu latar" : "Putar lagu latar"}
          className="fixed right-4 bottom-5 z-40 inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-2 shadow-lg backdrop-blur-sm transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] sm:right-6 sm:bottom-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--gold)",
            color: "var(--text-primary)",
          }}
        >
          <Disc3
            className={`h-5 w-5 shrink-0 ${isPlaying ? "animate-spin" : ""}`}
            style={{
              color: "var(--gold)",
              animationDuration: "7s",
            }}
            aria-hidden="true"
          />
          {hasText(acara.musik?.judul) && (
            <span className="hidden max-w-[140px] truncate text-[11px] font-medium sm:inline">
              {acara.musik?.judul}
            </span>
          )}
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      )}
      <main className="relative mx-auto min-h-screen w-full max-w-[500px] stationery-sheet sm:min-h-0 sm:border md:max-w-3xl lg:max-w-4xl">
      <ThemeCornerOrnaments tema={temaKey} color="var(--gold)" />
      <article className="px-6 pt-12 pb-16 sm:px-10 md:px-14 md:pt-16">
        {/* MASTHEAD */}
        <header className="animate-fade-up mx-auto max-w-2xl text-center">
          <ThemeHeaderCrown tema={temaKey} color="var(--gold)" />
          <p className="micro-label">{meta.label}</p>

          <h1 className="font-editorial mt-4 text-[2.2rem] leading-[1.12] font-normal sm:text-[2.55rem]">
            {displayName}
          </h1>

          {(hasText(acara.pemilik.nim) ||
            hasText(acara.pemilik.jurusan) ||
            hasText(acara.pemilik.fakultas) ||
            hasText(acara.pemilik.kampus)) && (
            <div
              className="mt-4 space-y-1 text-xs tracking-wide"
              style={{ color: "var(--text-secondary)" }}
            >
              {hasText(acara.pemilik.nim) && (
                <p className="tracking-[0.14em] uppercase" style={{ color: "var(--text-muted)" }}>
                  NIM {acara.pemilik.nim}
                </p>
              )}
              {hasText(acara.pemilik.jurusan) && <p>{acara.pemilik.jurusan}</p>}
              {hasText(acara.pemilik.fakultas) && <p>{acara.pemilik.fakultas}</p>}
              {hasText(acara.pemilik.kampus) && (
                <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  {acara.pemilik.kampus}
                </p>
              )}
            </div>
          )}

          <div
            className="mt-6 inline-block border-y px-5 py-2 text-xs"
            style={{
              borderColor: "var(--hairline)",
              color: "var(--text-secondary)",
            }}
          >
            Untuk{" "}
            <span
              className="font-editorial text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {invitedGuest}
            </span>
          </div>
        </header>

        <ThemeSectionDivider tema={temaKey} />

        {/* 2. PEMBUKA SINGKAT */}
        <section
          aria-label="Pembuka"
          className="animate-fade-up-delay-2 mx-auto max-w-2xl px-2 text-center"
        >
          <p
            className="font-editorial text-[1.0625rem] leading-[1.85] italic"
            style={{ color: "var(--text-secondary)" }}
          >
            {pembukaTeks}
          </p>
        </section>

        <ThemeSectionDivider tema={temaKey} />

        {/* 3. DETAIL ACARA (Architectural Tabular Layout) */}
        <Reveal>
        <section aria-label="Detail Acara">
          <div className="text-center">
            <p className="micro-label">Waktu &amp; Tempat</p>
            <h2 className="font-editorial mt-2 text-2xl font-normal">
              Detail Acara
            </h2>
          </div>

          {/* Judul proposal / penelitian & abstrak & tautan dokumen (sempro, semhas, sidang) */}
          {isAcademicEvent && hasText(judulKarya) && (
            <div
              className="mt-7 border-l-2 py-1 pl-4"
              style={{ borderColor: "var(--gold)" }}
            >
              <p className="micro-label">{meta.labelJudulKarya}</p>
              <p className="font-editorial mt-2 text-lg leading-snug">
                {judulKarya}
              </p>
              {hasText(acara.akademik?.abstrak) && (
                <p
                  className="mt-3 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {acara.akademik?.abstrak}
                </p>
              )}
              {isSemhasOrSidang &&
                hasText(acara.akademik?.tautanDokumen?.url) && (
                  <a
                    href={acara.akademik?.tautanDokumen?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 border-b pb-0.5 text-xs font-semibold tracking-wider uppercase"
                    style={{
                      color: "var(--accent)",
                      borderColor: "var(--accent)",
                    }}
                  >
                    <span>
                      {hasText(acara.akademik?.tautanDokumen?.label)
                        ? acara.akademik?.tautanDokumen?.label
                        : "Buka Dokumen / Presentasi"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
            </div>
          )}

          {/* Tabular schedule rows */}
          <dl
            className="mt-7 divide-y border-y text-sm"
            style={{ borderColor: "var(--hairline)" }}
          >
            {hasText(acara.detail.tanggalTeks) && (
              <div
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <dt
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Tanggal
                </dt>
                <dd className="font-editorial text-base sm:col-span-2">
                  {acara.detail.tanggalTeks}
                </dd>
              </div>
            )}

            {hasText(acara.detail.jam) && (
              <div
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <dt
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Waktu
                </dt>
                <dd className="sm:col-span-2">
                  <p className="font-editorial text-base">{acara.detail.jam}</p>
                  {acara.jenisAcara === "wisuda" &&
                    hasText(acara.detail.sesiWisuda) && (
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {acara.detail.sesiWisuda}
                      </p>
                    )}
                </dd>
              </div>
            )}

            {(hasText(tempatUtama) || hasText(acara.detail.alamat)) && (
              <div
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <dt
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  {isAcademicEvent ? "Ruang" : "Tempat"}
                </dt>
                <dd className="sm:col-span-2">
                  {hasText(tempatUtama) && (
                    <p className="font-editorial text-base">{tempatUtama}</p>
                  )}
                  {hasText(acara.detail.alamat) && (
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {acara.detail.alamat}
                    </p>
                  )}
                </dd>
              </div>
            )}

            {isAcademicEvent && hasText(acara.detail.linkRuangOnline) && (
              <div
                className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <dt
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Daring
                </dt>
                <dd className="sm:col-span-2">
                  <a
                    href={acara.detail.linkRuangOnline}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border-b pb-0.5 text-sm font-medium"
                    style={{
                      color: "var(--accent)",
                      borderColor: "var(--accent)",
                    }}
                  >
                    <span>Buka Ruang Online</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {hasText(acara.detail.googleMapsUrl) && (
            <a
              href={acara.detail.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-primary group mt-6 inline-flex w-full items-center justify-center gap-2 px-5"
            >
              <span>Buka di Google Maps</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          )}
        </section>
        </Reveal>

        {/* 4. HITUNG MUNDUR */}
        {hasText(acara.detail.tanggalISO) && (
          <Reveal delayMs={60}>
          <section className="mt-12" aria-label="Hitung Mundur">
            <p className="micro-label mb-4 text-center">Menuju Hari Acara</p>
            <Countdown tanggalISO={acara.detail.tanggalISO} />
          </section>
          </Reveal>
        )}

        {/* 5. FOTO (Editorial Gallery Plate) */}
        {showPhotoSection && (
          <>
            <ThemeSectionDivider tema={temaKey} />
            <Reveal variant="scale">
            <section aria-label="Galeri Foto">
              <div className="mb-7 text-center">
                <p className="micro-label">Dokumentasi</p>
                <h2 className="font-editorial mt-2 text-2xl font-normal">
                  Potret &amp; Momen
                </h2>
              </div>

              {hasText(fotoUtamaUrl) && (
                <figure className="mx-auto max-w-md">
                  {temaKey === "gelap-resmi" ? (
                    <div
                      className="relative overflow-hidden border p-3"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-subtle)",
                      }}
                    >
                      <ArtDecoCorners color="var(--gold)" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fotoUtamaUrl}
                        alt={acara.foto?.captionUtama || `Foto ${displayName}`}
                        className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                        loading="eager"
                      />
                    </div>
                  ) : temaKey === "kampus-hangat" ? (
                    <div
                      className="rounded-sm border p-3 pb-7 shadow-sm"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-surface)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fotoUtamaUrl}
                        alt={acara.foto?.captionUtama || `Foto ${displayName}`}
                        className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                        loading="eager"
                      />
                      {hasText(acara.foto?.captionUtama) && (
                        <p
                          className="font-editorial mt-4 text-center text-sm italic"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {acara.foto?.captionUtama}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div
                      className="arch-frame overflow-hidden border p-2.5"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-page)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fotoUtamaUrl}
                        alt={acara.foto?.captionUtama || `Foto ${displayName}`}
                        className="arch-frame aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                        loading="eager"
                      />
                    </div>
                  )}
                  {temaKey !== "kampus-hangat" &&
                    hasText(acara.foto?.captionUtama) && (
                      <figcaption
                        className="mt-3 text-center text-xs italic"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {acara.foto?.captionUtama}
                      </figcaption>
                    )}
                </figure>
              )}

              {fotoTambahanValid.length > 0 && (
                <div className="mx-auto mt-7 grid max-w-2xl grid-cols-2 gap-4 md:gap-6">
                  {fotoTambahanValid.map((item, idx) => {
                    const src = resolveImageUrl(item.src, {
                      width: 800,
                      quality: 80,
                    });
                    return (
                      <figure
                        key={`${item.src}-${idx}`}
                        className={idx % 2 === 1 ? "mt-5" : ""}
                      >
                        <div
                          className="overflow-hidden border p-1.5"
                          style={{
                            borderColor: "var(--border)",
                            backgroundColor: "var(--bg-page)",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt={item.caption || `Foto tambahan ${idx + 1}`}
                            className="aspect-[4/5] w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        {hasText(item.caption) && (
                          <figcaption
                            className="mt-2 text-[11px] leading-snug"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {item.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              )}
            </section>
            </Reveal>
          </>
        )}

        {/* 6. ORANG PENTING (Hanya untuk sempro, semhas, sidang akhir) */}
        {showPeopleSection && (
          <>
            <ThemeSectionDivider tema={temaKey} />
            <Reveal>
            <section aria-label="Dosen Pembimbing dan Penguji">
              <div className="mb-7 text-center">
                <p className="micro-label">Dewan Akademik</p>
                <h2 className="font-editorial mt-2 text-2xl font-normal">
                  Pembimbing &amp; Penguji
                </h2>
              </div>

              <div
                className={
                  pembimbingValid.length > 0 && pengujiValid.length > 0
                    ? "grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-10"
                    : "mx-auto max-w-xl"
                }
              >
              {pembimbingValid.length > 0 && (
                <div>
                  <h3
                    className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: "var(--gold)" }}
                  >
                    Dosen Pembimbing
                  </h3>
                  <ul
                    className="divide-y border-y"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    {pembimbingValid.map((p, idx) => (
                      <li
                        key={`pb-${idx}`}
                        className="py-3.5"
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        {hasText(p.peran) && (
                          <p
                            className="text-[11px] tracking-wide uppercase"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {p.peran}
                          </p>
                        )}
                        <p className="font-editorial mt-0.5 text-base">
                          {p.nama}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pengujiValid.length > 0 && (
                <div>
                  <h3
                    className="mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: "var(--gold)" }}
                  >
                    Dosen Penguji
                  </h3>
                  <ul
                    className="divide-y border-y"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    {pengujiValid.map((p, idx) => (
                      <li
                        key={`pg-${idx}`}
                        className="py-3.5"
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        {hasText(p.peran) && (
                          <p
                            className="text-[11px] tracking-wide uppercase"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {p.peran}
                          </p>
                        )}
                        <p className="font-editorial mt-0.5 text-base">
                          {p.nama}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              </div>
            </section>
            </Reveal>
          </>
        )}

        {/* 7. DRESS CODE & CATATAN TAMU */}
        {showDressCodeOrNotes && (
          <section
            className="mt-10 border-y px-5 py-6"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--hairline)",
            }}
            aria-label="Catatan Tamu"
          >
            <p className="micro-label text-center">Informasi Tambahan</p>
            <div className="mt-4 space-y-4 text-center text-sm">
              {hasText(acara.catatan?.dressCode) && (
                <div>
                  <p
                    className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Dress Code
                  </p>
                  <p className="font-editorial mt-1 text-base leading-relaxed">
                    {acara.catatan?.dressCode}
                  </p>
                </div>
              )}

              {hasText(acara.catatan?.catatanTamu) && (
                <div>
                  <p
                    className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Catatan untuk Tamu
                  </p>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {acara.catatan?.catatanTamu}
                  </p>
                </div>
              )}

              {acara.jenisAcara === "sidang" &&
                hasText(acara.catatan?.aturanRuanganSidang) && (
                  <div
                    className="border-t pt-4"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <p
                      className="text-[11px] font-semibold tracking-[0.16em] uppercase"
                      style={{ color: "var(--accent)" }}
                    >
                      Ketentuan Ruang Sidang
                    </p>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {acara.catatan?.aturanRuanganSidang}
                    </p>
                  </div>
                )}
            </div>
          </section>
        )}

        <ThemeSectionDivider tema={temaKey} />

        {/* 8. RSVP & 9. UCAPAN (1 kolom di HP, 2 kolom editorial sejajar di Tablet/Desktop) */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10">
        {/* 8. KONFIRMASI KEHADIRAN (RSVP) */}
        <Reveal variant="left">
        <section aria-label="Konfirmasi Kehadiran">
          <div className="text-center">
            <p className="micro-label">Reservasi</p>
            <h2 className="font-editorial mt-2 text-2xl font-normal">
              Konfirmasi Kehadiran
            </h2>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Mohon kesediaan Anda untuk mengonfirmasi kehadiran.
            </p>
          </div>

          {rsvpSuccess ? (
            <div
              className="mt-6 border px-5 py-6 text-center"
              style={{
                backgroundColor: "var(--success-soft)",
                borderColor: "var(--border)",
                color: "var(--success)",
              }}
              role="status"
            >
              <p className="font-editorial text-lg">
                Terima kasih atas konfirmasinya.
              </p>
              <p className="mt-1.5 text-xs opacity-90">
                Data kehadiran atas nama <strong>{rsvpNama}</strong> sudah
                tersimpan.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRsvpSuccess(false);
                  setRsvpPesan("");
                }}
                className="mt-4 cursor-pointer border-b pb-0.5 text-[11px] font-semibold tracking-[0.15em] uppercase"
                style={{ borderColor: "currentColor" }}
              >
                Isi Konfirmasi Lain
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmitRsvp}
              className="mt-7 space-y-5"
              noValidate
            >
              <div>
                <label
                  htmlFor="rsvp-nama"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Nama Lengkap <span style={{ color: "var(--danger)" }}>*</span>
                </label>
                <input
                  id="rsvp-nama"
                  type="text"
                  value={rsvpNama}
                  onChange={(e) => setRsvpNama(e.target.value)}
                  placeholder="Tulis nama Anda"
                  className="stationery-input mt-1"
                  required
                />
              </div>

              <div>
                <span
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Kehadiran <span style={{ color: "var(--danger)" }}>*</span>
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus("hadir")}
                    className="min-h-[46px] cursor-pointer rounded-sm border px-3 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                    style={{
                      backgroundColor:
                        rsvpStatus === "hadir" ? "var(--accent)" : "transparent",
                      color:
                        rsvpStatus === "hadir"
                          ? "var(--accent-text)"
                          : "var(--text-primary)",
                      borderColor:
                        rsvpStatus === "hadir"
                          ? "var(--accent)"
                          : "var(--border)",
                    }}
                  >
                    Hadir
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus("tidak_hadir")}
                    className="min-h-[46px] cursor-pointer rounded-sm border px-3 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                    style={{
                      backgroundColor:
                        rsvpStatus === "tidak_hadir"
                          ? "var(--accent)"
                          : "transparent",
                      color:
                        rsvpStatus === "tidak_hadir"
                          ? "var(--accent-text)"
                          : "var(--text-primary)",
                      borderColor:
                        rsvpStatus === "tidak_hadir"
                          ? "var(--accent)"
                          : "var(--border)",
                    }}
                  >
                    Tidak Hadir
                  </button>
                </div>
              </div>

              {rsvpStatus === "hadir" && (
                <div>
                  <label
                    htmlFor="rsvp-jumlah"
                    className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Jumlah Orang
                  </label>
                  <input
                    id="rsvp-jumlah"
                    type="number"
                    min={1}
                    max={20}
                    value={rsvpJumlah}
                    onChange={(e) => setRsvpJumlah(Number(e.target.value))}
                    className="stationery-input mt-1"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-pesan"
                  className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  Pesan Singkat (Opsional)
                </label>
                <textarea
                  id="rsvp-pesan"
                  rows={2}
                  value={rsvpPesan}
                  onChange={(e) => setRsvpPesan(e.target.value)}
                  placeholder="Contoh: InsyaAllah hadir tepat waktu"
                  className="stationery-input mt-1 min-h-[70px] resize-none"
                />
              </div>

              {rsvpError && (
                <p
                  className="border px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--danger-soft)",
                    borderColor: "var(--danger)",
                    color: "var(--danger)",
                  }}
                  role="alert"
                >
                  {rsvpError}
                </p>
              )}

              <button
                type="submit"
                disabled={rsvpSubmitting}
                className="btn-editorial-primary w-full cursor-pointer px-5"
              >
                {rsvpSubmitting
                  ? "Menyimpan..."
                  : "Kirim Konfirmasi Kehadiran"}
              </button>
            </form>
          )}
        </section>
        </Reveal>

        <div className="md:hidden">
          <ThemeSectionDivider tema={temaKey} />
        </div>

        {/* 9. KOLOM UCAPAN */}
        <Reveal variant="right" delayMs={80}>
        <section aria-label="Ucapan dan Doa">
          <div className="text-center">
            <p className="micro-label">Buku Tamu</p>
            <h2 className="font-editorial mt-2 text-2xl font-normal">
              Ucapan &amp; Doa
            </h2>
          </div>

          <form
            onSubmit={handleSubmitWish}
            className="mt-7 space-y-5"
            noValidate
          >
            <div>
              <label
                htmlFor="wish-nama"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--text-muted)" }}
              >
                Nama <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <input
                id="wish-nama"
                type="text"
                value={wishNama}
                onChange={(e) => setWishNama(e.target.value)}
                placeholder="Tulis nama Anda"
                className="stationery-input mt-1"
                required
              />
            </div>

            <div>
              <label
                htmlFor="wish-teks"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: "var(--text-muted)" }}
              >
                Ucapan <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <textarea
                id="wish-teks"
                rows={3}
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Tulis ucapan atau doa terbaik Anda..."
                className="stationery-input mt-1 min-h-[82px] resize-none"
                required
              />
            </div>

            {wishError && (
              <p
                className="border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--danger-soft)",
                  borderColor: "var(--danger)",
                  color: "var(--danger)",
                }}
                role="alert"
              >
                {wishError}
              </p>
            )}

            {wishSuccess && (
              <p
                className="border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--success-soft)",
                  borderColor: "var(--border)",
                  color: "var(--success)",
                }}
                role="status"
              >
                {wishSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={wishSubmitting}
              className="btn-editorial-primary w-full cursor-pointer px-5"
            >
              {wishSubmitting ? "Mengirim..." : "Kirim Ucapan"}
            </button>
          </form>

          {/* Daftar Ucapan */}
          <div className="mt-9">
            <p
              className="mb-3 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: "var(--text-muted)" }}
            >
              Ucapan Masuk ({wishes.length})
            </p>

            {wishesLoading ? (
              <p
                className="py-6 text-center text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Memuat ucapan...
              </p>
            ) : wishes.length === 0 ? (
              <div
                className="border-y py-7 text-center font-editorial text-sm italic"
                style={{
                  borderColor: "var(--hairline)",
                  color: "var(--text-muted)",
                }}
              >
                Belum ada ucapan. Jadilah yang pertama menulis doa untuk{" "}
                {acara.pemilik.nama}.
              </div>
            ) : (
              <ul
                className="divide-y border-y"
                style={{ borderColor: "var(--hairline)" }}
              >
                {wishes.map((w) => (
                  <li
                    key={w.id}
                    className="py-4"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-editorial text-base font-medium">
                        {w.nama}
                      </p>
                      <time
                        className="text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {formatDateTime(w.createdAt)}
                      </time>
                    </div>
                    <p
                      className="mt-1.5 text-sm leading-relaxed whitespace-pre-line"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {w.ucapan}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
        </Reveal>
        </div>

        {/* 10. TOMBOL BAGIKAN KE WHATSAPP */}
        <section className="mx-auto mt-10 max-w-md" aria-label="Bagikan Undangan">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="btn-editorial-outline flex w-full cursor-pointer items-center justify-center gap-2.5 px-5"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Bagikan ke WhatsApp</span>
          </button>
        </section>

        {/* 11. AMPLOP DIGITAL (OPSIONAL) */}
        {showAmplopSection && (
          <>
            <ThemeSectionDivider tema={temaKey} />
            <section aria-label="Amplop Digital">
              <div className="text-center">
                <p className="micro-label">Tanda Kasih</p>
                <h2 className="font-editorial mt-2 text-2xl font-normal">
                  Amplop Digital
                </h2>
                {hasText(acara.amplopDigital?.catatan) && (
                  <p
                    className="mt-2.5 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {acara.amplopDigital?.catatan}
                  </p>
                )}
              </div>

              <div
                className={`mt-6 grid grid-cols-1 gap-4 ${
                  rekeningValid.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-md"
                }`}
              >
                {rekeningValid.map((rek, idx) => (
                  <div
                    key={`${rek.bank}-${idx}`}
                    className="card-lift border p-2"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-subtle)",
                    }}
                  >
                    <div
                      className="border px-5 py-5 text-center"
                      style={{ borderColor: "var(--hairline)" }}
                    >
                      <p className="micro-label">{rek.bank}</p>
                      <p className="mt-2 font-mono text-lg font-semibold tracking-[0.08em]">
                        {rek.nomor}
                      </p>
                      {hasText(rek.atasNama) && (
                        <p
                          className="font-editorial mt-1 text-sm italic"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          a.n. {rek.atasNama}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopyAccount(rek.nomor, idx)}
                        className="btn-editorial-outline mt-4 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 px-4"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Nomor Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Salin Nomor</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* FOOTER */}
        <footer
          className="mt-14 border-t pt-8 text-center"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border font-editorial text-xs tracking-[0.14em]"
            style={{
              borderColor: "var(--hairline)",
              color: "var(--gold)",
            }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <p
            className="font-editorial mt-3 text-sm italic"
            style={{ color: "var(--text-secondary)" }}
          >
            Terima kasih atas doa dan kehadiran Anda.
          </p>
          {acara.paket === "plus" && (
            <p className="mt-5">
              <Link
                href={`/${eventSlug}/dashboard`}
                className="text-[11px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 hover:opacity-75"
                style={{ color: "var(--text-muted)" }}
              >
                Dashboard Pemilik Acara
              </Link>
            </p>
          )}
        </footer>
      </article>
    </main>
        </div>
      )}
    </div>
  );
}
