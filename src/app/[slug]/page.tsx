import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/InvitationView";
import {
  getDisplayOwnerName,
  getJenisAcaraMeta,
} from "@/lib/event-config";
import { loadEventBySlug } from "@/lib/event-source";
import { resolveImageUrl } from "@/lib/media-layer";
import { getServerStorageMode } from "@/lib/data-layer/server-db";

export const dynamic = "force-dynamic";

interface EventPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const acara = await loadEventBySlug(slug);
  if (!acara) {
    return {
      title: "Undangan Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }
  const meta = getJenisAcaraMeta(acara.jenisAcara);
  const nama = getDisplayOwnerName(acara);
  const title = `${meta.label} — ${nama}`;
  const description = [
    `${meta.label} ${nama}`,
    acara.pemilik.kampus,
    acara.detail.tanggalTeks,
    acara.detail.tempat || acara.detail.ruangSidang,
  ]
    .filter(Boolean)
    .join(" · ");

  const ogImage = resolveImageUrl(acara.foto?.utama, {
    width: 1200,
    quality: 80,
  });

  return {
    title,
    description,
    alternates: {
      canonical: `/${slug}`,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: `/${slug}`,
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function EventPage({
  params,
  searchParams,
}: EventPageProps) {
  const { slug } = await params;
  const acara = await loadEventBySlug(slug);

  if (!acara) {
    notFound();
  }

  const sp = await searchParams;
  const rawTo = Array.isArray(sp.to) ? sp.to[0] : sp.to;
  const guestName = typeof rawTo === "string" ? rawTo : "";
  const cleanSlug = slug.trim().toLowerCase();
  // Demo bawaan (contoh-*) selalu pakai storage lokal browser agar data uji coba pengunjung tidak mencemari Google Sheets publik
  const storageMode = cleanSlug.startsWith("contoh-")
    ? "local"
    : getServerStorageMode();

  return (
    <InvitationView
      eventSlug={cleanSlug}
      acara={acara}
      guestNameFromUrl={guestName}
      storageMode={storageMode}
    />
  );
}
