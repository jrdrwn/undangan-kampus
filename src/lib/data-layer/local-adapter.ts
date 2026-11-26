import type { AcaraData } from "@/lib/event-config";
import type {
  ChecklistItem,
  DataAdapter,
  GiftEntry,
  GiftInput,
  Guest,
  GuestInput,
  RsvpEntry,
  RsvpInput,
  WishEntry,
  WishInput,
} from "./types";

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika quota storage penuh
  }
}

export function createLocalAdapter(
  eventSlug: string,
  acara: AcaraData
): DataAdapter {
  const safeSlug = eventSlug.trim().toLowerCase() || "default";
  const KEYS = {
    guests: `ukd_local_${safeSlug}_guests_v1`,
    rsvps: `ukd_local_${safeSlug}_rsvps_v1`,
    wishes: `ukd_local_${safeSlug}_wishes_v1`,
    gifts: `ukd_local_${safeSlug}_gifts_v1`,
    checklist: `ukd_local_${safeSlug}_checklist_v1`,
  } as const;

  function seedGuestsIfNeeded(): Guest[] {
    if (typeof window === "undefined") return [];
    const existing = window.localStorage.getItem(KEYS.guests);
    if (existing !== null) {
      return readStore<Guest[]>(KEYS.guests, []);
    }
    const initial: Guest[] = (acara.dashboard?.daftarTamuAwal ?? []).map((g) => ({
      id: g.id || makeId("tamu"),
      nama: g.nama,
      kategori: g.kategori || "lainnya",
      statusUndangan: g.statusUndangan || "belum_dikirim",
      nomorWa: g.nomorWa || "",
      createdAt: new Date().toISOString(),
    }));
    writeStore(KEYS.guests, initial);
    return initial;
  }

  function seedChecklistIfNeeded(): ChecklistItem[] {
    if (typeof window === "undefined") return [];
    const existing = window.localStorage.getItem(KEYS.checklist);
    if (existing !== null) {
      return readStore<ChecklistItem[]>(KEYS.checklist, []);
    }
    const initial: ChecklistItem[] = (acara.dashboard?.checklistAwal ?? []).map(
      (c) => ({
        id: c.id || makeId("cek"),
        teks: c.teks,
        selesai: Boolean(c.selesai),
        createdAt: new Date().toISOString(),
      })
    );
    writeStore(KEYS.checklist, initial);
    return initial;
  }

  return {
    mode: "local",

    async getGuests(): Promise<Guest[]> {
      return seedGuestsIfNeeded();
    },

    async addGuest(input: GuestInput): Promise<Guest> {
      const list = seedGuestsIfNeeded();
      const item: Guest = {
        id: makeId("tamu"),
        nama: input.nama.trim(),
        kategori: input.kategori,
        statusUndangan: input.statusUndangan ?? "belum_dikirim",
        nomorWa: input.nomorWa?.trim() ?? "",
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...list];
      writeStore(KEYS.guests, next);
      return item;
    },

    async updateGuest(id: string, patch: Partial<GuestInput>): Promise<Guest> {
      const list = seedGuestsIfNeeded();
      let updated: Guest | null = null;
      const next = list.map((g) => {
        if (g.id !== id) return g;
        updated = {
          ...g,
          ...(patch.nama !== undefined ? { nama: patch.nama.trim() } : {}),
          ...(patch.kategori !== undefined ? { kategori: patch.kategori } : {}),
          ...(patch.statusUndangan !== undefined
            ? { statusUndangan: patch.statusUndangan }
            : {}),
          ...(patch.nomorWa !== undefined
            ? { nomorWa: patch.nomorWa.trim() }
            : {}),
        };
        return updated;
      });
      if (!updated) throw new Error("Tamu tidak ditemukan.");
      writeStore(KEYS.guests, next);
      return updated;
    },

    async deleteGuest(id: string): Promise<void> {
      const list = seedGuestsIfNeeded();
      writeStore(
        KEYS.guests,
        list.filter((g) => g.id !== id)
      );
    },

    async getRsvps(): Promise<RsvpEntry[]> {
      const list = readStore<RsvpEntry[]>(KEYS.rsvps, []);
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },

    async submitRsvp(input: RsvpInput): Promise<RsvpEntry> {
      const list = readStore<RsvpEntry[]>(KEYS.rsvps, []);
      const item: RsvpEntry = {
        id: makeId("rsvp"),
        nama: input.nama.trim(),
        jumlahOrang:
          input.status === "hadir"
            ? Math.max(1, Number(input.jumlahOrang) || 1)
            : 0,
        status: input.status,
        pesan: input.pesan?.trim() ?? "",
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...list];
      writeStore(KEYS.rsvps, next);
      return item;
    },

    async getWishes(includeHidden = false): Promise<WishEntry[]> {
      const list = readStore<WishEntry[]>(KEYS.wishes, []);
      const sorted = [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return includeHidden ? sorted : sorted.filter((w) => w.tampil);
    },

    async addWish(input: WishInput): Promise<WishEntry> {
      const list = readStore<WishEntry[]>(KEYS.wishes, []);
      const item: WishEntry = {
        id: makeId("ucapan"),
        nama: input.nama.trim(),
        ucapan: input.ucapan.trim(),
        tampil: true,
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...list];
      writeStore(KEYS.wishes, next);
      return item;
    },

    async toggleWishVisibility(id: string, tampil: boolean): Promise<WishEntry> {
      const list = readStore<WishEntry[]>(KEYS.wishes, []);
      let updated: WishEntry | null = null;
      const next = list.map((w) => {
        if (w.id !== id) return w;
        updated = { ...w, tampil };
        return updated;
      });
      if (!updated) throw new Error("Ucapan tidak ditemukan.");
      writeStore(KEYS.wishes, next);
      return updated;
    },

    async getGifts(): Promise<GiftEntry[]> {
      const list = readStore<GiftEntry[]>(KEYS.gifts, []);
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },

    async addGift(input: GiftInput): Promise<GiftEntry> {
      const list = readStore<GiftEntry[]>(KEYS.gifts, []);
      const item: GiftEntry = {
        id: makeId("amplop"),
        namaPemberi: input.namaPemberi.trim(),
        bentuk: input.bentuk.trim(),
        jumlahAtauKeterangan: input.jumlahAtauKeterangan.trim(),
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...list];
      writeStore(KEYS.gifts, next);
      return item;
    },

    async deleteGift(id: string): Promise<void> {
      const list = readStore<GiftEntry[]>(KEYS.gifts, []);
      writeStore(
        KEYS.gifts,
        list.filter((g) => g.id !== id)
      );
    },

    async getChecklist(): Promise<ChecklistItem[]> {
      return seedChecklistIfNeeded();
    },

    async addChecklistItem(teks: string): Promise<ChecklistItem> {
      const list = seedChecklistIfNeeded();
      const item: ChecklistItem = {
        id: makeId("cek"),
        teks: teks.trim(),
        selesai: false,
        createdAt: new Date().toISOString(),
      };
      const next = [...list, item];
      writeStore(KEYS.checklist, next);
      return item;
    },

    async updateChecklistItem(
      id: string,
      patch: { teks?: string; selesai?: boolean }
    ): Promise<ChecklistItem> {
      const list = seedChecklistIfNeeded();
      let updated: ChecklistItem | null = null;
      const next = list.map((c) => {
        if (c.id !== id) return c;
        updated = {
          ...c,
          ...(patch.teks !== undefined ? { teks: patch.teks.trim() } : {}),
          ...(patch.selesai !== undefined ? { selesai: patch.selesai } : {}),
        };
        return updated;
      });
      if (!updated) throw new Error("Item persiapan tidak ditemukan.");
      writeStore(KEYS.checklist, next);
      return updated;
    },

    async deleteChecklistItem(id: string): Promise<void> {
      const list = seedChecklistIfNeeded();
      writeStore(
        KEYS.checklist,
        list.filter((c) => c.id !== id)
      );
    },
  };
}
