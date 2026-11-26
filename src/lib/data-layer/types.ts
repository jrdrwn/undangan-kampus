export type StorageMode = "local" | "sheets" | "neon";

export type GuestCategory = "keluarga" | "teman" | "dosen" | "lainnya";
export type InviteStatus = "belum_dikirim" | "sudah_dikirim";
export type AttendanceStatus = "hadir" | "tidak_hadir";

export interface Guest {
  id: string;
  nama: string;
  kategori: GuestCategory;
  statusUndangan: InviteStatus;
  nomorWa?: string;
  createdAt: string;
}

export interface GuestInput {
  nama: string;
  kategori: GuestCategory;
  statusUndangan?: InviteStatus;
  nomorWa?: string;
}

export interface RsvpEntry {
  id: string;
  nama: string;
  jumlahOrang: number;
  status: AttendanceStatus;
  pesan: string;
  createdAt: string;
}

export interface RsvpInput {
  nama: string;
  jumlahOrang: number;
  status: AttendanceStatus;
  pesan?: string;
}

export interface WishEntry {
  id: string;
  nama: string;
  ucapan: string;
  tampil: boolean;
  createdAt: string;
}

export interface WishInput {
  nama: string;
  ucapan: string;
}

export interface GiftEntry {
  id: string;
  namaPemberi: string;
  bentuk: string;
  jumlahAtauKeterangan: string;
  createdAt: string;
}

export interface GiftInput {
  namaPemberi: string;
  bentuk: string;
  jumlahAtauKeterangan: string;
}

export interface ChecklistItem {
  id: string;
  teks: string;
  selesai: boolean;
  createdAt: string;
}

export interface DataAdapter {
  mode: StorageMode;
  // Guests
  getGuests(): Promise<Guest[]>;
  addGuest(input: GuestInput): Promise<Guest>;
  updateGuest(id: string, patch: Partial<GuestInput>): Promise<Guest>;
  deleteGuest(id: string): Promise<void>;
  // RSVPs
  getRsvps(): Promise<RsvpEntry[]>;
  submitRsvp(input: RsvpInput): Promise<RsvpEntry>;
  // Wishes
  getWishes(includeHidden?: boolean): Promise<WishEntry[]>;
  addWish(input: WishInput): Promise<WishEntry>;
  toggleWishVisibility(id: string, tampil: boolean): Promise<WishEntry>;
  // Gifts
  getGifts(): Promise<GiftEntry[]>;
  addGift(input: GiftInput): Promise<GiftEntry>;
  deleteGift(id: string): Promise<void>;
  // Checklist
  getChecklist(): Promise<ChecklistItem[]>;
  addChecklistItem(teks: string): Promise<ChecklistItem>;
  updateChecklistItem(
    id: string,
    patch: { teks?: string; selesai?: boolean }
  ): Promise<ChecklistItem>;
  deleteChecklistItem(id: string): Promise<void>;
}
