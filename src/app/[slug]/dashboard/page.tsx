import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDisplayOwnerName } from "@/lib/event-config";
import { loadEventBySlug } from "@/lib/event-source";
import { getTheme } from "@/lib/themes";
import { getServerStorageMode } from "@/lib/data-layer/server-db";
import DashboardView from "@/components/DashboardView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Pemilik Acara",
  robots: { index: false, follow: false },
};

interface EventDashboardPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EventDashboardPage({
  params,
}: EventDashboardPageProps) {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();
  const acara = await loadEventBySlug(cleanSlug);

  if (!acara) {
    notFound();
  }

  const theme = getTheme(acara.tema);

  // Jika paket "biasa", dashboard tamu tidak ditampilkan sama sekali
  if (acara.paket !== "plus") {
    return (
      <div
        className="min-h-screen"
        style={{
          ...(theme.vars as React.CSSProperties),
          backgroundColor: "var(--bg-page)",
          color: "var(--text-primary)",
        }}
      >
        <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 py-12 text-center">
          <div className="card-surface w-full p-7">
            <h1 className="font-editorial text-2xl font-semibold">
              Dashboard Tidak Aktif
            </h1>
            <p
              className="mt-2.5 text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Undangan <strong>{getDisplayOwnerName(acara)}</strong> menggunakan{" "}
              <strong>Paket Biasa</strong>. Dashboard tamu hanya tersedia pada{" "}
              <strong>Paket Plus</strong>.
            </p>
            <Link
              href={`/${cleanSlug}`}
              className="btn-primary mt-6 inline-flex w-full items-center justify-center px-4 text-sm"
            >
              Kembali ke Undangan
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Demo bawaan (contoh-*) selalu pakai storage lokal browser agar tidak tercampur antar pengunjung
  const storageMode = cleanSlug.startsWith("contoh-")
    ? "local"
    : getServerStorageMode();
  return (
    <DashboardView
      eventSlug={cleanSlug}
      acara={acara}
      storageMode={storageMode}
    />
  );
}
