import type { Metadata } from "next";
import RedeemBuilderView from "@/components/RedeemBuilderView";
import { getServerStorageMode } from "@/lib/data-layer/server-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Aktivasi Lisensi & Buat Undangan",
  description:
    "Aktifkan kode lisensi dari Lynk.id dan buat link undangan digital acara kampus Anda.",
  robots: { index: false, follow: false },
};

export default function BuatPage() {
  const storageMode = getServerStorageMode();
  return <RedeemBuilderView isLocalMode={storageMode === "local"} />;
}
