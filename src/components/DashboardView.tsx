"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Pencil,
  Trash2,
  Send,
  Eye,
  EyeOff,
  Download,
  Copy,
  Check,
  Gift,
  ListChecks,
  MessageSquare,
  ClipboardList,
  ArrowLeft,
} from "lucide-react";
import {
  type AcaraData,
  getDisplayOwnerName,
  getJenisAcaraMeta,
} from "@/lib/event-config";
import { getTheme } from "@/lib/themes";
import {
  getDataLayer,
  type ChecklistItem,
  type GiftEntry,
  type Guest,
  type GuestCategory,
  type InviteStatus,
  type RsvpEntry,
  type StorageMode,
  type WishEntry,
} from "@/lib/data-layer";

interface DashboardViewProps {
  eventSlug: string;
  acara: AcaraData;
  storageMode: StorageMode;
}

type ActiveTab = "tamu" | "rsvp" | "ucapan" | "amplop" | "persiapan";

const CATEGORY_LABELS: Record<GuestCategory, string> = {
  keluarga: "Keluarga",
  teman: "Teman",
  dosen: "Dosen",
  lainnya: "Lainnya",
};

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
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

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function DashboardView({
  eventSlug,
  acara,
  storageMode,
}: DashboardViewProps) {
  const dataLayer = useMemo(
    () => getDataLayer(storageMode, eventSlug, acara),
    [storageMode, eventSlug, acara]
  );
  const theme = getTheme(acara.tema);
  const sessionKey = `ukd_dashboard_auth_${eventSlug}_v1`;
  const meta = getJenisAcaraMeta(acara.jenisAcara);
  const displayName = getDisplayOwnerName(acara);
  const amplopAktif = Boolean(acara.amplopDigital?.aktif);

  // Auth state
  const [authorized, setAuthorized] = useState(false);
  const [accessInput, setAccessInput] = useState("");
  const [authError, setAuthError] = useState("");

  // Data state
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("tamu");
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);
  const [gifts, setGifts] = useState<GiftEntry[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  // Feedback banner
  const [banner, setBanner] = useState<string>("");
  const [copiedRecap, setCopiedRecap] = useState(false);

  // Guest form state (add / edit)
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [guestNama, setGuestNama] = useState("");
  const [guestKategori, setGuestKategori] = useState<GuestCategory>("teman");
  const [guestStatus, setGuestStatus] = useState<InviteStatus>("belum_dikirim");
  const [guestWa, setGuestWa] = useState("");
  const [guestFormError, setGuestFormError] = useState("");

  // Gift form state
  const [giftNama, setGiftNama] = useState("");
  const [giftBentuk, setGiftBentuk] = useState("Transfer Bank");
  const [giftJumlah, setGiftJumlah] = useState("");
  const [giftFormError, setGiftFormError] = useState("");

  // Checklist form state
  const [newCheckText, setNewCheckText] = useState("");
  const [checkFormError, setCheckFormError] = useState("");
  const [editingCheckId, setEditingCheckId] = useState<string | null>(null);
  const [editingCheckText, setEditingCheckText] = useState("");

  const showBanner = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner(""), 3200);
  };

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(sessionKey) === "1") {
        setAuthorized(true);
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, [sessionKey]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [g, r, w, gi, ch] = await Promise.all([
        dataLayer.getGuests(),
        dataLayer.getRsvps(),
        dataLayer.getWishes(true),
        amplopAktif ? dataLayer.getGifts() : Promise.resolve([]),
        dataLayer.getChecklist(),
      ]);
      setGuests(g);
      setRsvps(r);
      setWishes(w);
      setGifts(gi);
      setChecklist(ch);
    } catch {
      // Tetap tampilkan state kosong yang rapi
    } finally {
      setLoading(false);
    }
  }, [dataLayer, amplopAktif]);

  useEffect(() => {
    if (authorized) {
      loadAll();
    }
  }, [authorized, loadAll]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const expected = (acara.dashboard?.kodeAkses ?? "123456").trim();
    if (!accessInput.trim()) {
      setAuthError("Mohon masukkan kode akses.");
      return;
    }
    if (accessInput.trim() !== expected) {
      setAuthError(
        "PIN akses tidak cocok. Periksa kembali PIN yang Anda buat saat aktivasi, atau hubungi admin WhatsApp jika lupa."
      );
      return;
    }
    setAuthorized(true);
    try {
      window.sessionStorage.setItem(sessionKey, "1");
    } catch {
      // Abaikan
    }
  };

  const handleLogout = () => {
    setAuthorized(false);
    setAccessInput("");
    try {
      window.sessionStorage.removeItem(sessionKey);
    } catch {
      // Abaikan
    }
  };

  // Pemetaan RSVP terbaru per nama tamu
  const rsvpByGuestName = useMemo(() => {
    const map = new Map<string, RsvpEntry>();
    for (const r of rsvps) {
      const key = normalizeName(r.nama);
      if (!map.has(key)) {
        map.set(key, r);
      }
    }
    return map;
  }, [rsvps]);

  // Ringkasan atas
  const summary = useMemo(() => {
    const totalDiundang = guests.length;
    let tamuHadir = 0;
    let tamuTidakHadir = 0;
    let belumMenjawab = 0;

    for (const g of guests) {
      const match = rsvpByGuestName.get(normalizeName(g.nama));
      if (!match) {
        belumMenjawab += 1;
      } else if (match.status === "hadir") {
        tamuHadir += 1;
      } else {
        tamuTidakHadir += 1;
      }
    }

    const totalRsvpHadir = rsvps.filter((r) => r.status === "hadir").length;
    const totalRsvpTidakHadir = rsvps.filter(
      (r) => r.status === "tidak_hadir"
    ).length;
    const totalOrangHadir = rsvps
      .filter((r) => r.status === "hadir")
      .reduce((acc, r) => acc + (r.jumlahOrang || 1), 0);

    return {
      totalDiundang,
      hadir: Math.max(tamuHadir, totalRsvpHadir),
      tidakHadir: Math.max(tamuTidakHadir, totalRsvpTidakHadir),
      belumMenjawab,
      totalOrangHadir,
    };
  }, [guests, rsvps, rsvpByGuestName]);

  // Handler Daftar Tamu
  const resetGuestForm = () => {
    setEditingGuestId(null);
    setGuestNama("");
    setGuestKategori("teman");
    setGuestStatus("belum_dikirim");
    setGuestWa("");
    setGuestFormError("");
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestFormError("");
    if (!guestNama.trim()) {
      setGuestFormError("Nama tamu wajib diisi.");
      return;
    }
    try {
      if (editingGuestId) {
        const updated = await dataLayer.updateGuest(editingGuestId, {
          nama: guestNama.trim(),
          kategori: guestKategori,
          statusUndangan: guestStatus,
          nomorWa: guestWa.trim(),
        });
        setGuests((prev) =>
          prev.map((g) => (g.id === updated.id ? updated : g))
        );
        showBanner("Data tamu berhasil diperbarui.");
      } else {
        const created = await dataLayer.addGuest({
          nama: guestNama.trim(),
          kategori: guestKategori,
          statusUndangan: guestStatus,
          nomorWa: guestWa.trim(),
        });
        setGuests((prev) => [created, ...prev]);
        showBanner("Tamu baru berhasil ditambahkan.");
      }
      resetGuestForm();
    } catch (err) {
      setGuestFormError(
        err instanceof Error ? err.message : "Gagal menyimpan data tamu."
      );
    }
  };

  const handleEditGuest = (g: Guest) => {
    setEditingGuestId(g.id);
    setGuestNama(g.nama);
    setGuestKategori(g.kategori);
    setGuestStatus(g.statusUndangan);
    setGuestWa(g.nomorWa ?? "");
    setGuestFormError("");
  };

  const handleDeleteGuest = async (id: string) => {
    await dataLayer.deleteGuest(id);
    setGuests((prev) => prev.filter((g) => g.id !== id));
    if (editingGuestId === id) resetGuestForm();
    showBanner("Tamu dihapus dari daftar.");
  };

  const handleToggleInviteStatus = async (g: Guest) => {
    const nextStatus: InviteStatus =
      g.statusUndangan === "sudah_dikirim" ? "belum_dikirim" : "sudah_dikirim";
    const updated = await dataLayer.updateGuest(g.id, {
      statusUndangan: nextStatus,
    });
    setGuests((prev) => prev.map((item) => (item.id === g.id ? updated : item)));
  };

  const handleSendWhatsAppInvite = async (g: Guest) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const personalLink = `${origin}/${eventSlug}?to=${encodeURIComponent(g.nama)}`;
    const message = `Halo ${g.nama},\n\nDengan hormat, saya mengundang Bapak/Ibu/Saudara/i untuk menghadiri ${meta.label} ${displayName}${
      acara.detail.tanggalTeks ? ` pada ${acara.detail.tanggalTeks}` : ""
    }.\n\nDetail undangan dapat dibuka melalui tautan berikut:\n${personalLink}\n\nTerima kasih.`;

    const cleanPhone = (g.nomorWa ?? "").replace(/[^\d]/g, "");
    const normalizedPhone = cleanPhone.startsWith("0")
      ? `62${cleanPhone.slice(1)}`
      : cleanPhone;
    const waUrl = normalizedPhone
      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");

    if (g.statusUndangan !== "sudah_dikirim") {
      const updated = await dataLayer.updateGuest(g.id, {
        statusUndangan: "sudah_dikirim",
      });
      setGuests((prev) =>
        prev.map((item) => (item.id === g.id ? updated : item))
      );
    }
  };

  // Handler Ucapan
  const handleToggleWish = async (w: WishEntry) => {
    const updated = await dataLayer.toggleWishVisibility(w.id, !w.tampil);
    setWishes((prev) => prev.map((item) => (item.id === w.id ? updated : item)));
    showBanner(
      updated.tampil
        ? "Ucapan ditampilkan kembali di undangan."
        : "Ucapan disembunyikan dari halaman undangan."
    );
  };

  // Handler Amplop
  const handleAddGift = async (e: React.FormEvent) => {
    e.preventDefault();
    setGiftFormError("");
    if (!giftNama.trim() || !giftBentuk.trim() || !giftJumlah.trim()) {
      setGiftFormError("Nama pemberi, bentuk, dan jumlah/keterangan wajib diisi.");
      return;
    }
    const created = await dataLayer.addGift({
      namaPemberi: giftNama.trim(),
      bentuk: giftBentuk.trim(),
      jumlahAtauKeterangan: giftJumlah.trim(),
    });
    setGifts((prev) => [created, ...prev]);
    setGiftNama("");
    setGiftJumlah("");
    showBanner("Catatan amplop/hadiah berhasil ditambahkan.");
  };

  const handleDeleteGift = async (id: string) => {
    await dataLayer.deleteGift(id);
    setGifts((prev) => prev.filter((g) => g.id !== id));
    showBanner("Catatan amplop dihapus.");
  };

  // Handler Checklist
  const handleAddChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckFormError("");
    if (!newCheckText.trim()) {
      setCheckFormError("Tulis item persiapan terlebih dahulu.");
      return;
    }
    const created = await dataLayer.addChecklistItem(newCheckText.trim());
    setChecklist((prev) => [...prev, created]);
    setNewCheckText("");
    showBanner("Item persiapan ditambahkan.");
  };

  const handleToggleChecklist = async (item: ChecklistItem) => {
    const updated = await dataLayer.updateChecklistItem(item.id, {
      selesai: !item.selesai,
    });
    setChecklist((prev) =>
      prev.map((c) => (c.id === item.id ? updated : c))
    );
  };

  const handleSaveChecklistEdit = async (id: string) => {
    if (!editingCheckText.trim()) return;
    const updated = await dataLayer.updateChecklistItem(id, {
      teks: editingCheckText.trim(),
    });
    setChecklist((prev) => prev.map((c) => (c.id === id ? updated : c)));
    setEditingCheckId(null);
    setEditingCheckText("");
    showBanner("Item persiapan diperbarui.");
  };

  const handleDeleteChecklist = async (id: string) => {
    await dataLayer.deleteChecklistItem(id);
    setChecklist((prev) => prev.filter((c) => c.id !== id));
    showBanner("Item persiapan dihapus.");
  };

  // Ekspor CSV (Daftar Tamu + RSVP)
  const handleDownloadCsv = () => {
    const rows: string[][] = [
      [
        "Tipe",
        "Nama",
        "Kategori",
        "Status Undangan",
        "Status RSVP",
        "Jumlah Orang",
        "Pesan",
        "Waktu",
      ],
    ];

    for (const g of guests) {
      const match = rsvpByGuestName.get(normalizeName(g.nama));
      rows.push([
        "Daftar Tamu",
        g.nama,
        CATEGORY_LABELS[g.kategori],
        g.statusUndangan === "sudah_dikirim" ? "Sudah Dikirim" : "Belum Dikirim",
        match
          ? match.status === "hadir"
            ? "Hadir"
            : "Tidak Hadir"
          : "Belum Menjawab",
        match ? String(match.jumlahOrang) : "-",
        match?.pesan ?? "",
        match ? formatDateTime(match.createdAt) : formatDateTime(g.createdAt),
      ]);
    }

    // Tambahkan RSVP dari tamu yang belum ada di daftar tamu
    const guestNamesSet = new Set(guests.map((g) => normalizeName(g.nama)));
    for (const r of rsvps) {
      if (!guestNamesSet.has(normalizeName(r.nama))) {
        rows.push([
          "RSVP Tambahan",
          r.nama,
          "-",
          "-",
          r.status === "hadir" ? "Hadir" : "Tidak Hadir",
          String(r.jumlahOrang),
          r.pesan,
          formatDateTime(r.createdAt),
        ]);
      }
    }

    const csvContent =
      "\uFEFF" +
      rows.map((row) => row.map(escapeCsvCell).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-tamu-rsvp-${eventSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showBanner("File CSV daftar tamu & RSVP berhasil diunduh.");
  };

  // Salin Rekap Singkat WhatsApp
  const handleCopyWhatsAppRecap = async () => {
    const checklistDone = checklist.filter((c) => c.selesai).length;
    const text = [
      `*Rekap ${meta.label} — ${displayName}*`,
      acara.detail.tanggalTeks ? `Tanggal: ${acara.detail.tanggalTeks}` : "",
      "",
      `• Total tamu diundang: ${summary.totalDiundang}`,
      `• Konfirmasi hadir: ${summary.hadir} (${summary.totalOrangHadir} orang)`,
      `• Tidak bisa hadir: ${summary.tidakHadir}`,
      `• Belum menjawab: ${summary.belumMenjawab}`,
      `• Ucapan masuk: ${wishes.length}`,
      `• Persiapan selesai: ${checklistDone}/${checklist.length}`,
    ]
      .filter((line, idx) => idx === 2 || line !== "")
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback
    }
    setCopiedRecap(true);
    showBanner("Rekap singkat siap ditempel ke WhatsApp.");
    window.setTimeout(() => setCopiedRecap(false), 2500);
  };

  // HALAMAN LOGIN KODE AKSES
  if (!authorized) {
    return (
      <div
        className="min-h-screen"
        style={{
          ...(theme.vars as React.CSSProperties),
          backgroundColor: "var(--bg-page)",
          color: "var(--text-primary)",
        }}
      >
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
          <div className="card-surface p-6 sm:p-8">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
              }}
            >
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>

            <h1 className="font-editorial mt-4 text-center text-2xl font-semibold">
              Dashboard Pemilik Acara
            </h1>
            <p
              className="mt-1.5 text-center text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Masukkan kode akses untuk mengelola tamu, RSVP, dan ucapan acara{" "}
              <strong>{displayName}</strong>.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="kode-akses"
                  className="mb-1 block text-xs font-semibold"
                >
                  Kode Akses
                </label>
                <input
                  id="kode-akses"
                  type="password"
                  value={accessInput}
                  onChange={(e) => setAccessInput(e.target.value)}
                  placeholder="Masukkan kode akses"
                  className="field-input"
                  autoFocus
                />
              </div>

              {authError && (
                <p
                  className="rounded-lg px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--danger-soft)",
                    color: "var(--danger)",
                  }}
                  role="alert"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="btn-primary w-full cursor-pointer px-4 text-sm"
              >
                Masuk Dashboard
              </button>
            </form>

            <div className="mt-5 text-center">
              <Link
                href={`/${eventSlug}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                style={{ color: "var(--text-muted)" }}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kembali ke Halaman Undangan</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // DASHBOARD UTAMA
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: "tamu", label: `Tamu (${guests.length})`, icon: <Users className="h-4 w-4" /> },
    { id: "rsvp", label: `RSVP (${rsvps.length})`, icon: <ClipboardList className="h-4 w-4" /> },
    { id: "ucapan", label: `Ucapan (${wishes.length})`, icon: <MessageSquare className="h-4 w-4" /> },
    ...(amplopAktif
      ? [{ id: "amplop" as const, label: `Amplop (${gifts.length})`, icon: <Gift className="h-4 w-4" /> }]
      : []),
    { id: "persiapan", label: `Persiapan (${checklist.length})`, icon: <ListChecks className="h-4 w-4" /> },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        ...(theme.vars as React.CSSProperties),
        backgroundColor: "var(--bg-page)",
        color: "var(--text-primary)",
      }}
    >
      <main className="mx-auto max-w-4xl px-4 py-6 pb-14">
      {/* Header Dashboard */}
      <header className="card-surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--gold)" }}
          >
            Dashboard Paket Plus • {meta.badge}
          </p>
          <h1 className="font-editorial mt-0.5 text-2xl font-semibold">
            {displayName}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${eventSlug}`}
            className="btn-outline inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Lihat Undangan</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-outline inline-flex cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      {/* Banner notifikasi */}
      {banner && (
        <div
          className="mt-4 rounded-xl border px-4 py-3 text-xs font-semibold"
          style={{
            backgroundColor: "var(--success-soft)",
            borderColor: "var(--border)",
            color: "var(--success)",
          }}
          role="status"
        >
          {banner}
        </div>
      )}

      {/* 1. RINGKASAN DI ATAS */}
      <section
        className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
        aria-label="Ringkasan Kehadiran"
      >
        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Tamu Diundang
            </span>
            <Users className="h-4 w-4" style={{ color: "var(--accent)" }} />
          </div>
          <p className="font-serif-heading mt-2 text-2xl font-semibold">
            {summary.totalDiundang}
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Konfirmasi Hadir
            </span>
            <CheckCircle2 className="h-4 w-4" style={{ color: "var(--success)" }} />
          </div>
          <p className="font-serif-heading mt-2 text-2xl font-semibold">
            {summary.hadir}
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Total {summary.totalOrangHadir} orang
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Tidak Bisa Hadir
            </span>
            <XCircle className="h-4 w-4" style={{ color: "var(--danger)" }} />
          </div>
          <p className="font-serif-heading mt-2 text-2xl font-semibold">
            {summary.tidakHadir}
          </p>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Belum Menjawab
            </span>
            <Clock className="h-4 w-4" style={{ color: "var(--gold)" }} />
          </div>
          <p className="font-serif-heading mt-2 text-2xl font-semibold">
            {summary.belumMenjawab}
          </p>
        </div>
      </section>

      {/* 8. TOMBOL UNDUH CSV & SALIN REKAP WHATSAPP */}
      <section className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="btn-primary inline-flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 text-xs sm:text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Unduh Daftar Tamu &amp; RSVP (CSV)</span>
        </button>
        <button
          type="button"
          onClick={handleCopyWhatsAppRecap}
          className="btn-outline inline-flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 text-xs font-semibold sm:text-sm"
        >
          {copiedRecap ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Rekap Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Salin Rekap Singkat WhatsApp</span>
            </>
          )}
        </button>
      </section>

      {/* Navigasi Tab */}
      <nav
        className="mt-5 flex gap-2 overflow-x-auto pb-1"
        aria-label="Menu Dashboard"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors sm:text-sm"
              style={{
                backgroundColor: isActive ? "var(--accent)" : "var(--bg-surface)",
                color: isActive ? "var(--accent-text)" : "var(--text-primary)",
                borderColor: isActive ? "var(--accent)" : "var(--border)",
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {loading ? (
        <div className="card-surface mt-4 p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Memuat data dashboard...
        </div>
      ) : (
        <>
          {/* TAB 2 & 3: DAFTAR TAMU & KIRIM WHATSAPP */}
          {activeTab === "tamu" && (
            <section className="mt-4 space-y-4">
              <form
                onSubmit={handleSaveGuest}
                className="card-surface space-y-3 p-5"
                noValidate
              >
                <h2 className="font-serif-heading text-lg font-semibold">
                  {editingGuestId ? "Ubah Data Tamu" : "Tambah Tamu Baru"}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="guest-nama"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Nama Tamu <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                      id="guest-nama"
                      type="text"
                      value={guestNama}
                      onChange={(e) => setGuestNama(e.target.value)}
                      placeholder="Contoh: Dr. Andi Pratama"
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="guest-kategori"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Kategori
                    </label>
                    <select
                      id="guest-kategori"
                      value={guestKategori}
                      onChange={(e) =>
                        setGuestKategori(e.target.value as GuestCategory)
                      }
                      className="field-input"
                    >
                      <option value="keluarga">Keluarga</option>
                      <option value="teman">Teman</option>
                      <option value="dosen">Dosen</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="guest-status"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Status Undangan
                    </label>
                    <select
                      id="guest-status"
                      value={guestStatus}
                      onChange={(e) =>
                        setGuestStatus(e.target.value as InviteStatus)
                      }
                      className="field-input"
                    >
                      <option value="belum_dikirim">Belum Dikirim</option>
                      <option value="sudah_dikirim">Sudah Dikirim</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="guest-wa"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Nomor WhatsApp (Opsional)
                    </label>
                    <input
                      id="guest-wa"
                      type="tel"
                      value={guestWa}
                      onChange={(e) => setGuestWa(e.target.value)}
                      placeholder="Contoh: 08123456789"
                      className="field-input"
                    />
                  </div>
                </div>

                {guestFormError && (
                  <p
                    className="rounded-lg px-3 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: "var(--danger-soft)",
                      color: "var(--danger)",
                    }}
                    role="alert"
                  >
                    {guestFormError}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="btn-primary inline-flex cursor-pointer items-center gap-2 px-5 text-xs sm:text-sm"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{editingGuestId ? "Simpan Perubahan" : "Tambah Tamu"}</span>
                  </button>
                  {editingGuestId && (
                    <button
                      type="button"
                      onClick={resetGuestForm}
                      className="btn-outline cursor-pointer px-4 text-xs font-semibold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="card-surface p-5">
                <h2 className="font-serif-heading mb-3 text-lg font-semibold">
                  Daftar Tamu ({guests.length})
                </h2>

                {guests.length === 0 ? (
                  <div
                    className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                    }}
                  >
                    Belum ada tamu di daftar. Tambahkan tamu melalui formulir di atas.
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {guests.map((g) => {
                      const match = rsvpByGuestName.get(normalizeName(g.nama));
                      return (
                        <li
                          key={g.id}
                          className="rounded-xl border p-4"
                          style={{
                            backgroundColor: "var(--bg-subtle)",
                            borderColor: "var(--border)",
                          }}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-semibold">{g.nama}</p>
                              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
                                <span
                                  className="rounded-full px-2.5 py-0.5"
                                  style={{
                                    backgroundColor: "var(--bg-surface)",
                                    border: "1px solid var(--border)",
                                  }}
                                >
                                  {CATEGORY_LABELS[g.kategori]}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleInviteStatus(g)}
                                  className="cursor-pointer rounded-full px-2.5 py-0.5"
                                  style={{
                                    backgroundColor:
                                      g.statusUndangan === "sudah_dikirim"
                                        ? "var(--success-soft)"
                                        : "var(--bg-surface)",
                                    color:
                                      g.statusUndangan === "sudah_dikirim"
                                        ? "var(--success)"
                                        : "var(--text-secondary)",
                                    border: "1px solid var(--border)",
                                  }}
                                  title="Klik untuk ubah status pengiriman"
                                >
                                  {g.statusUndangan === "sudah_dikirim"
                                    ? "Sudah Dikirim"
                                    : "Belum Dikirim"}
                                </button>
                                <span
                                  className="rounded-full px-2.5 py-0.5"
                                  style={{
                                    backgroundColor: match
                                      ? match.status === "hadir"
                                        ? "var(--success-soft)"
                                        : "var(--danger-soft)"
                                      : "var(--bg-surface)",
                                    color: match
                                      ? match.status === "hadir"
                                        ? "var(--success)"
                                        : "var(--danger)"
                                      : "var(--text-muted)",
                                    border: "1px solid var(--border)",
                                  }}
                                >
                                  RSVP:{" "}
                                  {match
                                    ? match.status === "hadir"
                                      ? `Hadir (${match.jumlahOrang})`
                                      : "Tidak Hadir"
                                    : "Belum Menjawab"}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleSendWhatsAppInvite(g)}
                                className="btn-primary inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 px-3 text-xs"
                              >
                                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Kirim WA</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditGuest(g)}
                                className="btn-outline inline-flex min-h-[40px] cursor-pointer items-center gap-1 px-3 text-xs"
                                aria-label={`Ubah ${g.nama}`}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Ubah</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGuest(g.id)}
                                className="btn-outline inline-flex min-h-[40px] cursor-pointer items-center gap-1 px-3 text-xs"
                                style={{ color: "var(--danger)" }}
                                aria-label={`Hapus ${g.nama}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* TAB 4: DAFTAR RSVP MASUK */}
          {activeTab === "rsvp" && (
            <section className="card-surface mt-4 p-5">
              <h2 className="font-serif-heading mb-3 text-lg font-semibold">
                RSVP Masuk ({rsvps.length})
              </h2>
              {rsvps.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  Belum ada konfirmasi kehadiran yang masuk dari halaman undangan.
                </div>
              ) : (
                <ul className="space-y-3">
                  {rsvps.map((r) => (
                    <li
                      key={r.id}
                      className="rounded-xl border p-4"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{r.nama}</p>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{
                            backgroundColor:
                              r.status === "hadir"
                                ? "var(--success-soft)"
                                : "var(--danger-soft)",
                            color:
                              r.status === "hadir"
                                ? "var(--success)"
                                : "var(--danger)",
                          }}
                        >
                          {r.status === "hadir"
                            ? `Hadir (${r.jumlahOrang} orang)`
                            : "Tidak Hadir"}
                        </span>
                      </div>
                      {r.pesan && (
                        <p
                          className="mt-2 text-xs leading-relaxed"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          “{r.pesan}”
                        </p>
                      )}
                      <p
                        className="mt-2 text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {formatDateTime(r.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* TAB 5: DAFTAR UCAPAN MASUK + TAMPILKAN/SEMBUNYIKAN */}
          {activeTab === "ucapan" && (
            <section className="card-surface mt-4 p-5">
              <h2 className="font-serif-heading mb-1 text-lg font-semibold">
                Ucapan Masuk ({wishes.length})
              </h2>
              <p className="mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
                Ucapan yang disembunyikan tidak akan muncul di halaman undangan.
              </p>

              {wishes.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  Belum ada ucapan yang masuk dari tamu.
                </div>
              ) : (
                <ul className="space-y-3">
                  {wishes.map((w) => (
                    <li
                      key={w.id}
                      className="rounded-xl border p-4"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--border)",
                        opacity: w.tampil ? 1 : 0.68,
                      }}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold">{w.nama}</p>
                            <span
                              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                              style={{
                                backgroundColor: w.tampil
                                  ? "var(--success-soft)"
                                  : "var(--bg-surface)",
                                color: w.tampil
                                  ? "var(--success)"
                                  : "var(--text-muted)",
                              }}
                            >
                              {w.tampil ? "Ditampilkan" : "Disembunyikan"}
                            </span>
                          </div>
                          <p
                            className="mt-1.5 text-sm leading-relaxed whitespace-pre-line"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {w.ucapan}
                          </p>
                          <p
                            className="mt-1.5 text-[11px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {formatDateTime(w.createdAt)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleWish(w)}
                          className="btn-outline inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 px-3 text-xs font-semibold"
                        >
                          {w.tampil ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Sembunyikan</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tampilkan</span>
                            </>
                          )}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* TAB 6: CATATAN AMPLOP / HADIAH (Hanya jika fitur amplop aktif) */}
          {activeTab === "amplop" && amplopAktif && (
            <section className="mt-4 space-y-4">
              <form
                onSubmit={handleAddGift}
                className="card-surface space-y-3 p-5"
                noValidate
              >
                <h2 className="font-serif-heading text-lg font-semibold">
                  Catat Amplop / Hadiah Diterima
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="gift-nama"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Nama Pemberi <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                      id="gift-nama"
                      type="text"
                      value={giftNama}
                      onChange={(e) => setGiftNama(e.target.value)}
                      placeholder="Contoh: Ibu Rina"
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gift-bentuk"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Bentuk <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <select
                      id="gift-bentuk"
                      value={giftBentuk}
                      onChange={(e) => setGiftBentuk(e.target.value)}
                      className="field-input"
                    >
                      <option value="Transfer Bank">Transfer Bank</option>
                      <option value="E-Wallet">E-Wallet</option>
                      <option value="Tunai">Tunai</option>
                      <option value="Hadiah / Kado">Hadiah / Kado</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="gift-jumlah"
                      className="mb-1 block text-xs font-semibold"
                    >
                      Jumlah / Keterangan{" "}
                      <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                      id="gift-jumlah"
                      type="text"
                      value={giftJumlah}
                      onChange={(e) => setGiftJumlah(e.target.value)}
                      placeholder="Rp 100.000 / Buket"
                      className="field-input"
                    />
                  </div>
                </div>

                {giftFormError && (
                  <p
                    className="rounded-lg px-3 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: "var(--danger-soft)",
                      color: "var(--danger)",
                    }}
                    role="alert"
                  >
                    {giftFormError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-primary inline-flex cursor-pointer items-center gap-2 px-5 text-xs sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Catatan</span>
                </button>
              </form>

              <div className="card-surface p-5">
                <h2 className="font-serif-heading mb-3 text-lg font-semibold">
                  Daftar Amplop &amp; Hadiah ({gifts.length})
                </h2>
                {gifts.length === 0 ? (
                  <div
                    className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                    }}
                  >
                    Belum ada catatan amplop atau hadiah yang masuk.
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {gifts.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                        style={{
                          backgroundColor: "var(--bg-subtle)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {item.namaPemberi}
                          </p>
                          <p
                            className="mt-0.5 text-xs"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {item.bentuk} •{" "}
                            <strong>{item.jumlahAtauKeterangan}</strong>
                          </p>
                          <p
                            className="mt-1 text-[11px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {formatDateTime(item.createdAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGift(item.id)}
                          className="btn-outline inline-flex min-h-[40px] cursor-pointer items-center gap-1 px-3 text-xs"
                          style={{ color: "var(--danger)" }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* TAB 7: DAFTAR PERSIAPAN ACARA (CHECKLIST) */}
          {activeTab === "persiapan" && (
            <section className="mt-4 space-y-4">
              <form
                onSubmit={handleAddChecklist}
                className="card-surface space-y-3 p-5"
                noValidate
              >
                <h2 className="font-serif-heading text-lg font-semibold">
                  Tambah Persiapan Acara
                </h2>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    value={newCheckText}
                    onChange={(e) => setNewCheckText(e.target.value)}
                    placeholder="Contoh: Siapkan slide presentasi cadangan di flashdisk"
                    className="field-input flex-1"
                  />
                  <button
                    type="submit"
                    className="btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 px-5 text-xs sm:text-sm"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah</span>
                  </button>
                </div>
                {checkFormError && (
                  <p
                    className="rounded-lg px-3 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: "var(--danger-soft)",
                      color: "var(--danger)",
                    }}
                    role="alert"
                  >
                    {checkFormError}
                  </p>
                )}
              </form>

              <div className="card-surface p-5">
                <h2 className="font-serif-heading mb-3 text-lg font-semibold">
                  Daftar Persiapan ({checklist.filter((c) => c.selesai).length}/
                  {checklist.length} selesai)
                </h2>
                {checklist.length === 0 ? (
                  <div
                    className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                    }}
                  >
                    Daftar persiapan masih kosong. Tambahkan tugas persiapan di atas.
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {checklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        style={{
                          backgroundColor: "var(--bg-subtle)",
                          borderColor: "var(--border)",
                        }}
                      >
                        {editingCheckId === item.id ? (
                          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={editingCheckText}
                              onChange={(e) =>
                                setEditingCheckText(e.target.value)
                              }
                              className="field-input flex-1"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveChecklistEdit(item.id)}
                                className="btn-primary min-h-[40px] cursor-pointer px-3 text-xs"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCheckId(null)}
                                className="btn-outline min-h-[40px] cursor-pointer px-3 text-xs"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <label className="flex flex-1 cursor-pointer items-center gap-3 text-sm">
                              <input
                                type="checkbox"
                                checked={item.selesai}
                                onChange={() => handleToggleChecklist(item)}
                                className="h-5 w-5 accent-current"
                              />
                              <span
                                className={
                                  item.selesai ? "line-through opacity-60" : ""
                                }
                              >
                                {item.teks}
                              </span>
                            </label>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCheckId(item.id);
                                  setEditingCheckText(item.teks);
                                }}
                                className="btn-outline inline-flex min-h-[38px] cursor-pointer items-center gap-1 px-2.5 text-xs"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Ubah</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteChecklist(item.id)}
                                className="btn-outline inline-flex min-h-[38px] cursor-pointer items-center gap-1 px-2.5 text-xs"
                                style={{ color: "var(--danger)" }}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </main>
    </div>
  );
}
