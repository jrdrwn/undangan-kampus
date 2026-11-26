import { neon } from "@neondatabase/serverless";
import type { StorageMode } from "./types";

export function getServerStorageMode(): StorageMode {
  if (process.env.GOOGLE_SHEETS_WEBAPP_URL?.trim()) {
    return "sheets";
  }
  if (process.env.DATABASE_URL?.trim()) {
    return "neon";
  }
  return "local";
}

export function getSheetsWebAppUrl(): string | null {
  return process.env.GOOGLE_SHEETS_WEBAPP_URL?.trim() || null;
}

export function getNeonSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diatur. Mode Neon hanya aktif setelah variabel environment diisi."
    );
  }
  return neon(url);
}

export function makeServerId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}
