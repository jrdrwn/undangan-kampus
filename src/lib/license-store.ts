import fs from "node:fs";
import path from "node:path";
import type { AcaraData, PaketType } from "@/lib/event-config";

export interface LocalLicenseRecord {
  code: string;
  paket: PaketType;
  status: "available" | "used";
  usedBySlug?: string;
  usedAt?: string;
}

interface LocalStoreFile {
  licenses: LocalLicenseRecord[];
  events: Record<string, AcaraData>;
}

const STORE_PATH = path.join(process.cwd(), "data", ".local-store.json");

const DEFAULT_LOCAL_LICENSES: LocalLicenseRecord[] = [
  { code: "DEMO-BIASA-01", paket: "biasa", status: "available" },
  { code: "DEMO-PLUS-01", paket: "plus", status: "available" },
  { code: "DEMO-PLUS-02", paket: "plus", status: "available" },
];

function readLocalStore(): LocalStoreFile {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {
        licenses: [...DEFAULT_LOCAL_LICENSES],
        events: {},
      };
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreFile>;
    return {
      licenses:
        Array.isArray(parsed.licenses) && parsed.licenses.length > 0
          ? parsed.licenses
          : [...DEFAULT_LOCAL_LICENSES],
      events: parsed.events && typeof parsed.events === "object" ? parsed.events : {},
    };
  } catch {
    return {
      licenses: [...DEFAULT_LOCAL_LICENSES],
      events: {},
    };
  }
}

function writeLocalStore(data: LocalStoreFile): void {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function getLocalCreatedEvent(slug: string): AcaraData | null {
  const store = readLocalStore();
  return store.events[slug.trim().toLowerCase()] ?? null;
}

export function getAllLocalCreatedEvents(): { slug: string; data: AcaraData }[] {
  const store = readLocalStore();
  return Object.entries(store.events).map(([slug, data]) => ({ slug, data }));
}

export function verifyLocalLicense(code: string): {
  valid: boolean;
  paket?: PaketType;
  error?: string;
} {
  const clean = code.trim().toUpperCase();
  const store = readLocalStore();
  const found = store.licenses.find((l) => l.code.toUpperCase() === clean);
  if (!found) {
    return { valid: false, error: "Kode lisensi tidak ditemukan." };
  }
  if (found.status === "used") {
    return {
      valid: false,
      error: `Kode lisensi sudah digunakan untuk undangan /${found.usedBySlug || ""}.`,
    };
  }
  return { valid: true, paket: found.paket };
}

export function redeemLocalLicense(
  code: string,
  slug: string,
  acara: AcaraData
): { ok: boolean; error?: string } {
  const cleanCode = code.trim().toUpperCase();
  const cleanSlug = slug.trim().toLowerCase();
  const store = readLocalStore();

  const idx = store.licenses.findIndex((l) => l.code.toUpperCase() === cleanCode);
  if (idx === -1) {
    return { ok: false, error: "Kode lisensi tidak ditemukan." };
  }
  if (store.licenses[idx].status === "used") {
    return { ok: false, error: "Kode lisensi sudah digunakan." };
  }
  if (store.events[cleanSlug]) {
    return {
      ok: false,
      error: `Link /${cleanSlug} sudah dipakai. Silakan pilih nama link lain.`,
    };
  }

  store.licenses[idx] = {
    ...store.licenses[idx],
    status: "used",
    usedBySlug: cleanSlug,
    usedAt: new Date().toISOString(),
  };
  store.events[cleanSlug] = {
    ...acara,
    paket: store.licenses[idx].paket,
  };
  writeLocalStore(store);
  return { ok: true };
}
