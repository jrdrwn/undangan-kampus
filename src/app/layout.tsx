import type { Metadata, Viewport } from "next";
import { getTheme } from "@/lib/themes";
import "./globals.css";

function getSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Undangan Digital Acara Kampus — Wisuda, Sempro, Semhas & Sidang Akhir",
    template: "%s | Undangan Kampus",
  },
  description:
    "Undangan digital mobile-first untuk wisuda, seminar proposal (sempro), seminar hasil (semhas), dan sidang akhir. Lengkap dengan nama tamu personal WhatsApp, Google Maps, RSVP, ucapan, lagu latar, dan dashboard tamu.",
  keywords: [
    "undangan wisuda digital",
    "undangan sempro",
    "undangan seminar proposal",
    "undangan semhas",
    "undangan seminar hasil",
    "undangan sidang akhir",
    "undangan skripsi online",
    "undangan kampus whatsapp",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Undangan Digital Acara Kampus",
    title: "Undangan Digital Acara Kampus — Wisuda, Sempro, Semhas & Sidang Akhir",
    description:
      "Bikin undangan wisuda, sempro, semhas, dan sidang akhir yang rapi dan langsung bisa dibagikan ke WhatsApp.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Undangan Digital Acara Kampus",
    description:
      "Undangan digital untuk wisuda, seminar proposal, seminar hasil, dan sidang akhir.",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15263B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const defaultTheme = getTheme("terang-resmi");

  return (
    <html lang="id" style={defaultTheme.vars as React.CSSProperties}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
