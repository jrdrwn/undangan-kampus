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

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = "Terjadi kesalahan saat menghubungi server data.";
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Gunakan pesan bawaan
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function createNeonAdapter(eventSlug: string): DataAdapter {
  const slug = encodeURIComponent(eventSlug.trim().toLowerCase());

  return {
    mode: "neon",

    getGuests() {
      return apiJson<Guest[]>(`/api/data/guests?slug=${slug}`);
    },

    addGuest(input: GuestInput) {
      return apiJson<Guest>("/api/data/guests", {
        method: "POST",
        body: JSON.stringify({ slug: eventSlug, ...input }),
      });
    },

    updateGuest(id: string, patch: Partial<GuestInput>) {
      return apiJson<Guest>("/api/data/guests", {
        method: "PATCH",
        body: JSON.stringify({ slug: eventSlug, id, ...patch }),
      });
    },

    async deleteGuest(id: string) {
      await apiJson<{ ok: boolean }>(
        `/api/data/guests?slug=${slug}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },

    getRsvps() {
      return apiJson<RsvpEntry[]>(`/api/data/rsvps?slug=${slug}`);
    },

    submitRsvp(input: RsvpInput) {
      return apiJson<RsvpEntry>("/api/data/rsvps", {
        method: "POST",
        body: JSON.stringify({ slug: eventSlug, ...input }),
      });
    },

    getWishes(includeHidden = false) {
      const allParam = includeHidden ? "&all=1" : "";
      return apiJson<WishEntry[]>(`/api/data/wishes?slug=${slug}${allParam}`);
    },

    addWish(input: WishInput) {
      return apiJson<WishEntry>("/api/data/wishes", {
        method: "POST",
        body: JSON.stringify({ slug: eventSlug, ...input }),
      });
    },

    toggleWishVisibility(id: string, tampil: boolean) {
      return apiJson<WishEntry>("/api/data/wishes", {
        method: "PATCH",
        body: JSON.stringify({ slug: eventSlug, id, tampil }),
      });
    },

    getGifts() {
      return apiJson<GiftEntry[]>(`/api/data/gifts?slug=${slug}`);
    },

    addGift(input: GiftInput) {
      return apiJson<GiftEntry>("/api/data/gifts", {
        method: "POST",
        body: JSON.stringify({ slug: eventSlug, ...input }),
      });
    },

    async deleteGift(id: string) {
      await apiJson<{ ok: boolean }>(
        `/api/data/gifts?slug=${slug}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },

    getChecklist() {
      return apiJson<ChecklistItem[]>(`/api/data/checklist?slug=${slug}`);
    },

    addChecklistItem(teks: string) {
      return apiJson<ChecklistItem>("/api/data/checklist", {
        method: "POST",
        body: JSON.stringify({ slug: eventSlug, teks }),
      });
    },

    updateChecklistItem(
      id: string,
      patch: { teks?: string; selesai?: boolean }
    ) {
      return apiJson<ChecklistItem>("/api/data/checklist", {
        method: "PATCH",
        body: JSON.stringify({ slug: eventSlug, id, ...patch }),
      });
    },

    async deleteChecklistItem(id: string) {
      await apiJson<{ ok: boolean }>(
        `/api/data/checklist?slug=${slug}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },
  };
}
