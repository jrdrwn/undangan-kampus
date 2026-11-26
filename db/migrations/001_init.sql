-- Migration 001: Initial multi-tenant schema for Undangan Kampus Digital (Neon Postgres)
-- Jalankan di Neon SQL Editor saat prepare production.

BEGIN;

CREATE TABLE IF NOT EXISTS guests (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'lainnya'
    CHECK (kategori IN ('keluarga', 'teman', 'dosen', 'lainnya')),
  status_undangan TEXT NOT NULL DEFAULT 'belum_dikirim'
    CHECK (status_undangan IN ('belum_dikirim', 'sudah_dikirim')),
  nomor_wa TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  nama TEXT NOT NULL,
  jumlah_orang INTEGER NOT NULL DEFAULT 1 CHECK (jumlah_orang >= 0),
  status TEXT NOT NULL CHECK (status IN ('hadir', 'tidak_hadir')),
  pesan TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  nama TEXT NOT NULL,
  ucapan TEXT NOT NULL,
  tampil BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  nama_pemberi TEXT NOT NULL,
  bentuk TEXT NOT NULL,
  jumlah_atau_keterangan TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  teks TEXT NOT NULL,
  selesai BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guests_slug_created ON guests (event_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rsvps_slug_created ON rsvps (event_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_slug_created ON wishes (event_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gifts_slug_created ON gifts (event_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_checklist_slug_created ON checklist_items (event_slug, created_at ASC);

COMMIT;
