"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Sparkles } from "lucide-react";
import {
  type AcaraData,
  getDisplayOwnerName,
  getJenisAcaraMeta,
} from "@/lib/event-config";
import { THEMES, getTheme, type ThemeKey } from "@/lib/themes";
import { ArtDecoCorners, ThemeMonogramSeal } from "./ThemeOrnaments";
import Reveal from "./Reveal";

const THEME_CHARACTER: Record<
  ThemeKey,
  { styleName: string; traits: string }
> = {
  "terang-resmi": {
    styleName: "Putih Gading & Navy",
    traits: "Bingkai lengkung · Ornamen daun · Galeri arch",
  },
  "gelap-resmi": {
    styleName: "Hitam Pekat & Emas",
    traits: "Siku sudut emas · Emblem berlian · Huruf kapital tegas",
  },
  "kampus-hangat": {
    styleName: "Krem Linen & Marun",
    traits: "Bingkai surat klasik · Perisai kampus · Foto polaroid",
  },
};

interface CatalogEventItem {
  slug: string;
  data: AcaraData;
}

interface CatalogShowcaseProps {
  events: CatalogEventItem[];
}

const ADMIN_WA = "6285935308118";
const ADMIN_WA_DISPLAY = "0859-3530-8118";
const PRICING = {
  biasa: "Rp 29.000",
  plus: "Rp 49.000",
};

const FAQ_ITEMS = [
  {
    q: "Apa bedanya kode lisensi dan PIN 123456?",
    a: "PIN 123456 hanya dipakai untuk mencoba halaman demo dashboard di contoh undangan. Untuk membuat undangan baru di halaman /buat, kamu perlu kode lisensi unik (format BIASA-XXXX-XXXX atau PLUS-XXXX-XXXX) yang dikirim setelah order di Lynk.id.",
  },
  {
    q: "Bagaimana cara pasang foto dan lagu latar sendiri?",
    a: "Cukup tempel link foto Google Drive (pastikan akses file diset Siapa saja yang memiliki link dapat melihat) atau URL gambar langsung. Untuk lagu latar, tempel link file MP3 atau link audio Google Drive di halaman /buat.",
  },
  {
    q: "Bagaimana kalau ada salah ketik tanggal, jam, atau nama setelah link jadi?",
    a: "Langsung hubungi admin lewat WhatsApp di bawah dengan menyebutkan link undangan kamu. Perubahan data akan segera dibantu perbarui.",
  },
  {
    q: "Apakah tamu bisa buka undangan tanpa install aplikasi?",
    a: "Bisa. Undangan dibuka langsung dari browser HP lewat link WhatsApp dan tetap ringan bahkan saat sinyal kurang stabil.",
  },
  {
    q: "Kode lisensi saya tidak terbaca atau error, harus hubungi ke mana?",
    a: `Langsung chat WhatsApp admin di ${ADMIN_WA_DISPLAY} sambil menyertakan bukti order Lynk.id agar segera dicek dan dibantu.`,
  },
];

const THEME_LIST: ThemeKey[] = ["terang-resmi", "gelap-resmi", "kampus-hangat"];

const EVENT_HIGHLIGHTS: Record<string, string> = {
  wisuda: "Nama & gelar, jadwal sesi wisuda, dress code, galeri foto, RSVP & ucapan.",
  sempro: "Judul proposal, abstrak singkat, pembimbing & penguji, ruang sidang atau link online.",
  semhas: "Judul hasil penelitian, tautan file presentasi/dokumen hasil, pembimbing & penguji.",
  sidang: "Penguji lengkap (ketua, sekretaris, anggota) dan ketentuan tamu di ruang sidang.",
};

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "UK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function CatalogShowcase({ events }: CatalogShowcaseProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    events[0]?.slug ?? "contoh-wisuda"
  );
  const [previewThemeKey, setPreviewThemeKey] = useState<ThemeKey>(
    events[0]?.data.tema ?? "terang-resmi"
  );
  const [previewGuestName, setPreviewGuestName] = useState("Budi Santoso");

  const activeEvent =
    events.find((e) => e.slug === selectedSlug) ?? events[0] ?? null;
  const activeTheme = getTheme(previewThemeKey);
  const activeMeta = activeEvent
    ? getJenisAcaraMeta(activeEvent.data.jenisAcara)
    : null;
  const activeOwner = activeEvent
    ? getDisplayOwnerName(activeEvent.data)
    : "Contoh Nama Kamu";

  const handleSelectEvent = (item: CatalogEventItem) => {
    setSelectedSlug(item.slug);
    setPreviewThemeKey(item.data.tema);
  };

  return (
    <div className="min-h-screen">
      {/* TOP EDITORIAL NAV */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(247, 244, 238, 0.92)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border font-editorial text-xs font-semibold tracking-wider"
              style={{
                borderColor: "var(--gold)",
                color: "var(--accent)",
              }}
            >
              UK
            </span>
            <span className="font-editorial text-base font-semibold tracking-tight sm:text-lg">
              Undangan Kampus
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-semibold tracking-[0.14em] uppercase sm:flex">
            <a href="#demo" className="hover:opacity-70">
              Demo Acara
            </a>
            <a href="#tema" className="hover:opacity-70">
              Pilihan Tema
            </a>
            <a href="#paket" className="hover:opacity-70">
              Harga &amp; Paket
            </a>
            <a href="#faq" className="hover:opacity-70">
              FAQ
            </a>
          </nav>

          <Link
            href="/buat"
            className="btn-editorial-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 text-[11px]"
          >
            <span>Aktifkan Lisensi</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* HERO SECTION: EDITORIAL COPY + LIVE INTERACTIVE PHONE PREVIEW */}
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy */}
          <div className="animate-fade-up lg:col-span-7">
            <div
              className="inline-flex items-center gap-2 border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--gold)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wisuda · Sempro · Semhas · Sidang Akhir</span>
            </div>

            <h1 className="font-editorial mt-6 text-[2.35rem] leading-[1.1] font-normal sm:text-[3.35rem]">
              Undangan wisuda &amp; sidang yang rapi.{" "}
              <span className="italic" style={{ color: "var(--gold)" }}>
                Tinggal kirim link ke WhatsApp.
              </span>
            </h1>

            <p
              className="mt-5 max-w-xl text-base leading-relaxed sm:text-[1.05rem]"
              style={{ color: "var(--text-secondary)" }}
            >
              Nggak perlu kirim poster yang pecah atau ketik ulang pesan satu per
              satu. Tiap tamu langsung melihat namanya sendiri di sampul, lengkap
              dengan jadwal, peta lokasi, lagu latar, dan konfirmasi hadir.
            </p>

            {/* Quick interactive controls on desktop/mobile */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/buat"
                className="btn-editorial-primary btn-sheen inline-flex items-center justify-center gap-2 px-7"
              >
                <span>Aktifkan Kode Lisensi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#demo"
                className="btn-editorial-outline inline-flex items-center justify-center px-7"
              >
                Lihat Contoh Undangan
              </a>
            </div>

            {/* Interactive Name Tester */}
            <div
              className="mt-9 border-t pt-6"
              style={{ borderColor: "var(--hairline)" }}
            >
              <label
                htmlFor="preview-guest"
                className="block text-[11px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: "var(--text-muted)" }}
              >
                Coba ketik nama tamu di sini:
              </label>
              <div className="mt-2 flex max-w-md items-center gap-3">
                <input
                  id="preview-guest"
                  type="text"
                  value={previewGuestName}
                  onChange={(e) => setPreviewGuestName(e.target.value)}
                  placeholder="Ketik nama tamu..."
                  className="stationery-input flex-1"
                />
                {activeEvent && (
                  <Link
                    href={`/${activeEvent.slug}?to=${encodeURIComponent(
                      previewGuestName.trim() || "Tamu Undangan"
                    )}`}
                    className="btn-editorial-outline inline-flex min-h-[42px] shrink-0 items-center gap-1 px-4 text-[11px]"
                  >
                    <span>Buka</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Live Interactive Phone Mockup */}
          <div className="animate-fade-up-delay-1 lg:col-span-5">
            <div className="mx-auto max-w-[340px]">
              {/* Event switcher pills above phone */}
              <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                {events.map((item) => {
                  const isSelected = item.slug === activeEvent?.slug;
                  const m = getJenisAcaraMeta(item.data.jenisAcara);
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => handleSelectEvent(item)}
                      className="cursor-pointer rounded-sm border px-2.5 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? "var(--accent)"
                          : "var(--bg-surface)",
                        color: isSelected
                          ? "var(--accent-text)"
                          : "var(--text-secondary)",
                        borderColor: isSelected
                          ? "var(--accent)"
                          : "var(--border)",
                      }}
                    >
                      {m.badge}
                    </button>
                  );
                })}
              </div>

              {/* Phone Frame */}
              <div
                className="rounded-[2.25rem] border-[6px] p-2.5 shadow-xl transition-colors duration-200"
                style={{
                  ...(activeTheme.vars as React.CSSProperties),
                  borderColor: "#1A1C20",
                  backgroundColor: "var(--cover-bg)",
                  color: "var(--cover-text)",
                }}
              >
                {/* Notch bar */}
                <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-white/20" />

                {/* Live Cover Preview inside phone — changes geometry, crest, and typography per theme */}
                <div
                  key={`${activeEvent?.slug}-${previewThemeKey}`}
                  className={`animate-fade-up relative border p-2 transition-all duration-300 ${
                    previewThemeKey === "terang-resmi"
                      ? "rounded-t-[8.5rem] rounded-b-[1.5rem]"
                      : previewThemeKey === "kampus-hangat"
                      ? "rounded-[1.5rem]"
                      : "rounded-none"
                  }`}
                  style={{
                    backgroundColor: "var(--cover-surface)",
                    borderColor: "var(--cover-hairline)",
                  }}
                >
                  {previewThemeKey === "gelap-resmi" && (
                    <ArtDecoCorners color="var(--cover-accent)" />
                  )}
                  <div
                    className={`flex min-h-[440px] flex-col justify-between border px-5 py-7 text-center transition-all duration-200 ${
                      previewThemeKey === "terang-resmi"
                        ? "rounded-t-[8rem] rounded-b-[1.15rem]"
                        : previewThemeKey === "kampus-hangat"
                        ? "rounded-[1.15rem] border-dashed"
                        : "rounded-none"
                    }`}
                    style={{ borderColor: "var(--cover-hairline)" }}
                  >
                    <p
                      className="text-[10px] font-semibold tracking-[0.22em] uppercase"
                      style={{ color: "var(--cover-accent)" }}
                    >
                      {activeMeta?.label ?? "Undangan Digital"}
                    </p>

                    <div className="my-5">
                      <ThemeMonogramSeal
                        tema={previewThemeKey}
                        initials={getInitials(
                          activeEvent?.data.pemilik.nama ?? "UK"
                        )}
                        size="sm"
                      />

                      <p
                        className={`font-editorial mt-4 leading-tight ${
                          previewThemeKey === "gelap-resmi"
                            ? "text-xl tracking-[0.06em] uppercase"
                            : previewThemeKey === "kampus-hangat"
                            ? "text-2xl italic"
                            : "text-2xl"
                        }`}
                      >
                        {activeOwner}
                      </p>

                      {activeEvent?.data.pemilik.kampus && (
                        <p
                          className="font-editorial mt-2 text-xs italic"
                          style={{ color: "var(--cover-muted)" }}
                        >
                          {activeEvent.data.pemilik.kampus}
                        </p>
                      )}

                      {activeEvent?.data.detail.tanggalTeks && (
                        <div className="mt-4">
                          <span
                            className={`inline-block text-[10px] font-semibold tracking-[0.2em] uppercase ${
                              previewThemeKey === "kampus-hangat"
                                ? "rounded-full border px-3 py-1"
                                : ""
                            }`}
                            style={{
                              color: "var(--cover-accent)",
                              borderColor: "var(--cover-hairline)",
                            }}
                          >
                            {activeEvent.data.detail.tanggalTeks}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <div
                        className="border-y py-3"
                        style={{ borderColor: "var(--cover-hairline)" }}
                      >
                        <p
                          className="text-[9px] tracking-[0.2em] uppercase"
                          style={{ color: "var(--cover-muted)" }}
                        >
                          Kepada Yth.
                        </p>
                        <p className="font-editorial mt-1 text-base">
                          {previewGuestName.trim() || "Tamu Undangan"}
                        </p>
                      </div>

                      {activeEvent && (
                        <Link
                          href={`/${activeEvent.slug}?to=${encodeURIComponent(
                            previewGuestName.trim() || "Tamu Undangan"
                          )}`}
                          className={`mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 px-4 text-[11px] font-semibold tracking-[0.16em] uppercase transition-opacity hover:opacity-90 ${
                            previewThemeKey === "kampus-hangat"
                              ? "rounded-full"
                              : previewThemeKey === "gelap-resmi"
                              ? "rounded-none"
                              : "rounded-sm"
                          }`}
                          style={{
                            backgroundColor: "var(--cover-btn-bg)",
                            color: "var(--cover-btn-text)",
                          }}
                        >
                          <span>Buka Undangan</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Theme dots below phone */}
              <div className="mt-4 flex items-center justify-center gap-2">
                {THEME_LIST.map((key) => {
                  const t = THEMES[key];
                  const active = previewThemeKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreviewThemeKey(key)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors"
                      style={{
                        backgroundColor: active
                          ? "var(--bg-surface)"
                          : "transparent",
                        borderColor: active ? "var(--gold)" : "var(--border)",
                        color: active
                          ? "var(--text-primary)"
                          : "var(--text-muted)",
                      }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: t.vars["--cover-bg"] }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 3 PILIHAN TEMA EDITORIAL */}
      <section
        id="tema"
        className="border-y py-14 sm:py-20"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
          <div className="max-w-xl">
            <p className="micro-label">Pilihan Tema</p>
            <h2 className="font-editorial mt-2 text-3xl font-normal sm:text-4xl">
              Pilih tema sesuai suasana acaramu.
            </h2>
            <p
              className="mt-2.5 text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Bukan cuma ganti warna. Bingkai, ornamen, dan bentuk fotonya ikut
              berubah. Klik salah satu untuk langsung melihatnya di layar HP di
              atas.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {THEME_LIST.map((key) => {
              const t = THEMES[key];
              const char = THEME_CHARACTER[key];
              const isSelected = previewThemeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreviewThemeKey(key)}
                  className={`relative cursor-pointer border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] ${
                    key === "terang-resmi"
                      ? "rounded-t-3xl rounded-b-md"
                      : key === "kampus-hangat"
                      ? "rounded-xl border-dashed"
                      : "rounded-none"
                  }`}
                  style={{
                    backgroundColor: t.vars["--bg-page"],
                    color: t.vars["--text-primary"],
                    borderColor: isSelected
                      ? t.vars["--gold"]
                      : t.vars["--border"],
                  }}
                >
                  {key === "gelap-resmi" && (
                    <ArtDecoCorners color={t.vars["--gold"]} />
                  )}
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[11px] font-semibold tracking-[0.18em] uppercase"
                      style={{ color: t.vars["--gold"] }}
                    >
                      {char.styleName}
                    </span>
                    <div className="flex gap-1.5">
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: t.vars["--cover-bg"] }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: t.vars["--accent"] }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: t.vars["--gold"] }}
                      />
                    </div>
                  </div>
                  <p
                    className={`font-editorial mt-4 text-2xl ${
                      key === "gelap-resmi"
                        ? "tracking-[0.06em] uppercase"
                        : key === "kampus-hangat"
                        ? "italic"
                        : ""
                    }`}
                  >
                    {t.label}
                  </p>
                  <p
                    className="mt-2 text-xs font-medium"
                    style={{ color: t.vars["--gold"] }}
                  >
                    {char.traits}
                  </p>
                  <p
                    className="mt-2 text-xs leading-relaxed"
                    style={{ color: t.vars["--text-secondary"] }}
                  >
                    {t.description}
                  </p>
                </button>
              );
            })}
          </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3: 4 DEMO ACARA KAMPUS */}
      <section id="demo" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="micro-label">Contoh Langsung</p>
            <h2 className="font-editorial mt-2 text-3xl font-normal sm:text-4xl">
              Isi undangannya ikut jenis acara kamu.
            </h2>
          </div>
          <p
            className="max-w-sm text-xs leading-relaxed sm:text-right"
            style={{ color: "var(--text-secondary)" }}
          >
            Wisuda nggak bakal muncul kolom dosen penguji. Sidang akhir bisa
            tambah aturan ruang tunggu. Bagian yang dikosongkan otomatis hilang.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {events.map(({ slug, data }) => {
            const meta = getJenisAcaraMeta(data.jenisAcara);
            const theme = getTheme(data.tema);
            const ownerName = getDisplayOwnerName(data);
            return (
              <article
                key={slug}
                className="flex flex-col justify-between border p-2.5"
                style={{
                  ...(theme.vars as React.CSSProperties),
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-primary)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="flex flex-1 flex-col justify-between border p-6"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                        style={{ color: "var(--gold)" }}
                      >
                        {meta.badge}
                      </span>
                      <span
                        className="border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase"
                        style={{
                          borderColor: "var(--hairline)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        Paket {data.paket === "plus" ? "Plus" : "Biasa"} ·{" "}
                        {theme.label}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-4 text-2xl font-normal">
                      {ownerName}
                    </h3>

                    <p
                      className="mt-2 text-xs leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {EVENT_HIGHLIGHTS[data.jenisAcara]}
                    </p>
                  </div>

                  <div
                    className="mt-6 flex flex-wrap gap-2.5 border-t pt-5"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <Link
                      href={`/${slug}?to=${encodeURIComponent(
                        previewGuestName.trim() || "Budi Santoso"
                      )}`}
                      className="btn-editorial-primary inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 px-4"
                    >
                      <span>Buka Undangan</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    {data.paket === "plus" && (
                      <Link
                        href={`/${slug}/dashboard`}
                        className="btn-editorial-outline inline-flex min-h-[44px] items-center justify-center px-4"
                      >
                        Dashboard
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: PERBANDINGAN PAKET BIASA VS PLUS */}
      <section
        id="paket"
        className="border-y py-16 sm:py-24"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="text-center">
            <p className="micro-label">Paket Biasa vs Plus</p>
            <h2 className="font-editorial mt-2 text-3xl font-normal sm:text-4xl">
              Cukup undangan saja, atau sekalian kelola tamu?
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Paket Biasa */}
            <div
              className="border p-7"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="micro-label">Paket Biasa</p>
                <span className="font-editorial text-2xl font-semibold">
                  {PRICING.biasa}
                </span>
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-normal">
                Link Undangan Siap Sebar
              </h3>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Untuk kamu yang cuma butuh halaman undangan rapi untuk dikirim
                ke keluarga, teman, dan dosen lewat WhatsApp.
              </p>

              <ul
                className="mt-6 space-y-3 border-t pt-5 text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                {[
                  "Isi menyesuaikan acara (Wisuda, Sempro, Semhas, atau Sidang)",
                  "Bebas pilih 1 dari 3 gaya tema",
                  "Nama tamu otomatis di sampul (?to=Nama+Tamu)",
                  "Jadwal, Google Maps, hitung mundur, galeri foto, dan lagu latar",
                  "Form RSVP, kolom ucapan, dan tombol bagikan ke WhatsApp",
                  "Amplop digital opsional (bisa dinyalakan atau dimatikan)",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--gold)" }}
                      aria-hidden="true"
                    />
                    <span style={{ color: "var(--text-secondary)" }}>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/contoh-sempro?to=Budi+Santoso"
                className="btn-editorial-outline mt-7 inline-flex w-full items-center justify-center gap-1.5 px-5"
              >
                <span>Lihat Contoh Paket Biasa</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Paket Plus */}
            <div
              className="border p-7"
              style={{
                backgroundColor: "var(--cover-bg)",
                color: "var(--cover-text)",
                borderColor: "var(--cover-accent)",
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: "var(--cover-accent)" }}
                >
                  Paket Plus
                </p>
                <span
                  className="font-editorial text-2xl font-semibold"
                  style={{ color: "var(--cover-accent)" }}
                >
                  {PRICING.plus}
                </span>
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-normal">
                Undangan + Dashboard Tamu
              </h3>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: "var(--cover-muted)" }}
              >
                Buat kamu yang mau pantau siapa saja yang hadir, kirim WA tinggal
                klik, dan rapikan daftar tamu tanpa ribet catat manual.
              </p>

              <ul
                className="mt-6 space-y-3 border-t pt-5 text-sm"
                style={{ borderColor: "var(--cover-hairline)" }}
              >
                {[
                  "Semua fitur yang ada di Paket Biasa",
                  "Rekap jumlah tamu diundang, hadir, berhalangan, dan belum jawab",
                  "Kirim undangan WhatsApp per tamu (pesan & link personal otomatis terisi)",
                  "Pantau RSVP masuk & sembunyikan ucapan jika diperlukan",
                  "Catatan amplop/hadiah & checklist persiapan acara",
                  "Unduh rekap tamu + RSVP ke CSV & salin ringkasan untuk WhatsApp",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--cover-accent)" }}
                      aria-hidden="true"
                    />
                    <span style={{ color: "var(--cover-text)" }}>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/contoh-wisuda/dashboard"
                className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-sm px-5 text-xs font-semibold tracking-[0.14em] uppercase transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--cover-btn-bg)",
                  color: "var(--cover-btn-text)",
                }}
              >
                <span>Buka Demo Dashboard</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <p
                className="mt-2.5 text-center text-[11px]"
                style={{ color: "var(--cover-muted)" }}
              >
                PIN demo dashboard: <strong>123456</strong> (khusus coba
                dashboard, bukan kode lisensi /buat)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: ALUR SINGKAT */}
      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        <div className="text-center">
          <p className="micro-label">Cara Pakai</p>
          <h2 className="font-editorial mt-2 text-2xl font-normal sm:text-3xl">
            Dari beli kode di Lynk.id sampai link jadi, cuma sebentar.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              no: "01",
              title: "Beli Kode Lisensi di Lynk.id",
              desc: "Pilih Paket Biasa atau Paket Plus. Begitu bayar, kode lisensi unik langsung dikirim otomatis.",
            },
            {
              no: "02",
              title: "Isi Data Acara di Halaman /buat",
              desc: "Masukkan kode lisensi, pilih jenis acara dan tema, lalu isi nama, jadwal, lokasi, foto, dan lagu.",
            },
            {
              no: "03",
              title: "Link Langsung Aktif",
              desc: "Nggak perlu tunggu admin. Link undangan dan dashboard langsung bisa kamu bagikan saat itu juga.",
            },
          ].map((step) => (
            <div
              key={step.no}
              className="border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <p className="micro-label">{step.no}</p>
              <h3 className="font-editorial mt-2 text-xl font-normal">
                {step.title}
              </h3>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: FAQ */}
      <section
        id="faq"
        className="border-t py-16 sm:py-20"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="text-center">
            <p className="micro-label">Pertanyaan Umum</p>
            <h2 className="font-editorial mt-2 text-2xl font-normal sm:text-3xl">
              Hal yang sering ditanyakan pembeli.
            </h2>
          </div>

          <dl
            className="mt-9 divide-y border-y"
            style={{ borderColor: "var(--hairline)" }}
          >
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.q}
                className="py-5"
                style={{ borderColor: "var(--hairline)" }}
              >
                <dt className="font-editorial text-lg font-medium">{item.q}</dt>
                <dd
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="border-t px-5 py-10 text-center text-xs"
        style={{
          borderColor: "var(--hairline)",
          color: "var(--text-muted)",
        }}
      >
        <p className="font-medium" style={{ color: "var(--text-primary)" }}>
          Undangan Digital Acara Kampus: Wisuda, Sempro, Semhas, dan Sidang Akhir.
        </p>
        <p className="mt-2">
          Butuh bantuan aktivasi kode lisensi atau mau tanya dulu?{" "}
          <a
            href={`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(
              "Halo kak, saya mau tanya soal Undangan Digital Kampus."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-4"
            style={{ color: "var(--accent)" }}
          >
            Chat WhatsApp Admin ({ADMIN_WA_DISPLAY})
          </a>
        </p>
      </footer>
    </div>
  );
}
