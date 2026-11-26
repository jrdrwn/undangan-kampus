import { NextRequest, NextResponse } from "next/server";
import {
  getNeonSql,
  getSheetsWebAppUrl,
  makeServerId,
} from "@/lib/data-layer/server-db";
import { sheetsGet, sheetsPost } from "@/lib/data-layer/sheets-client";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim().toLowerCase();
    if (!slug) {
      return NextResponse.json({ error: "Parameter slug wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      const data = await sheetsGet("guests", { slug });
      return NextResponse.json(data);
    }

    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, nama, kategori, status_undangan, nomor_wa, created_at
      FROM guests
      WHERE event_slug = ${slug}
      ORDER BY created_at DESC
    `;
    const mapped = rows.map((r) => ({
      id: r.id,
      nama: r.nama,
      kategori: r.kategori,
      statusUndangan: r.status_undangan,
      nomorWa: r.nomor_wa ?? "",
      createdAt: r.created_at,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat daftar tamu." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const nama = String(body.nama ?? "").trim();
    if (!slug || !nama) {
      return NextResponse.json({ error: "Slug acara dan nama tamu wajib diisi." }, { status: 400 });
    }
    const kategori = ["keluarga", "teman", "dosen", "lainnya"].includes(body.kategori)
      ? body.kategori
      : "lainnya";
    const statusUndangan =
      body.statusUndangan === "sudah_dikirim" ? "sudah_dikirim" : "belum_dikirim";
    const nomorWa = String(body.nomorWa ?? "").trim();
    const id = makeServerId("tamu");

    if (getSheetsWebAppUrl()) {
      const created = await sheetsPost("guests", "create", {
        id,
        slug,
        nama,
        kategori,
        statusUndangan,
        nomorWa,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json(created);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      INSERT INTO guests (id, event_slug, nama, kategori, status_undangan, nomor_wa)
      VALUES (${id}, ${slug}, ${nama}, ${kategori}, ${statusUndangan}, ${nomorWa})
      RETURNING id, nama, kategori, status_undangan, nomor_wa, created_at
    `;

    return NextResponse.json({
      id: row.id,
      nama: row.nama,
      kategori: row.kategori,
      statusUndangan: row.status_undangan,
      nomorWa: row.nomor_wa ?? "",
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah tamu." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const id = String(body.id ?? "").trim();
    if (!slug || !id) {
      return NextResponse.json({ error: "Slug dan ID tamu wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      const updated = await sheetsPost("guests", "update", {
        id,
        slug,
        ...(body.nama !== undefined ? { nama: String(body.nama).trim() } : {}),
        ...(body.kategori !== undefined ? { kategori: body.kategori } : {}),
        ...(body.statusUndangan !== undefined
          ? { statusUndangan: body.statusUndangan }
          : {}),
        ...(body.nomorWa !== undefined
          ? { nomorWa: String(body.nomorWa).trim() }
          : {}),
      });
      return NextResponse.json(updated);
    }

    const sql = getNeonSql();
    const [existing] = await sql`
      SELECT id, nama, kategori, status_undangan, nomor_wa, created_at
      FROM guests WHERE id = ${id} AND event_slug = ${slug}
    `;
    if (!existing) {
      return NextResponse.json({ error: "Tamu tidak ditemukan." }, { status: 404 });
    }

    const nama =
      body.nama !== undefined ? String(body.nama).trim() : existing.nama;
    const kategori =
      body.kategori !== undefined ? body.kategori : existing.kategori;
    const statusUndangan =
      body.statusUndangan !== undefined
        ? body.statusUndangan
        : existing.status_undangan;
    const nomorWa =
      body.nomorWa !== undefined ? String(body.nomorWa).trim() : existing.nomor_wa;

    const [row] = await sql`
      UPDATE guests
      SET nama = ${nama},
          kategori = ${kategori},
          status_undangan = ${statusUndangan},
          nomor_wa = ${nomorWa}
      WHERE id = ${id} AND event_slug = ${slug}
      RETURNING id, nama, kategori, status_undangan, nomor_wa, created_at
    `;

    return NextResponse.json({
      id: row.id,
      nama: row.nama,
      kategori: row.kategori,
      statusUndangan: row.status_undangan,
      nomorWa: row.nomor_wa ?? "",
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui tamu." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim().toLowerCase();
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!slug || !id) {
      return NextResponse.json({ error: "Slug dan ID tamu wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      await sheetsPost("guests", "delete", { id, slug });
      return NextResponse.json({ ok: true });
    }

    const sql = getNeonSql();
    await sql`DELETE FROM guests WHERE id = ${id} AND event_slug = ${slug}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus tamu." },
      { status: 500 }
    );
  }
}
