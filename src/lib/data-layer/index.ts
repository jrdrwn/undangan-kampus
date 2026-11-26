/**
 * Lapisan Akses Data (Data Layer) — Multi-Pembeli per eventSlug
 * ---------------------------------------------------------------------------
 * Mode otomatis dari environment server:
 * - GOOGLE_SHEETS_WEBAPP_URL diisi -> "sheets" (lewat /api/data/* ke Google Sheets)
 * - DATABASE_URL diisi             -> "neon"   (lewat /api/data/* ke Neon Postgres)
 * - Keduanya kosong (lokal)        -> "local"  (localStorage browser per slug)
 *
 * Halaman undangan dan dashboard tidak perlu tahu lokasi penyimpanannya.
 */

import type { AcaraData } from "@/lib/event-config";
import { createLocalAdapter } from "./local-adapter";
import { createNeonAdapter } from "./neon-adapter";
import type { DataAdapter, StorageMode } from "./types";

export function getDataLayer(
  mode: StorageMode,
  eventSlug: string,
  acara: AcaraData
): DataAdapter {
  if (mode === "sheets" || mode === "neon") {
    return createNeonAdapter(eventSlug);
  }
  return createLocalAdapter(eventSlug, acara);
}

export * from "./types";
