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
      const data = await sheetsGet("checklist", { slug });
      return NextResponse.json(data);
    }

    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, teks, selesai, created_at
      FROM checklist_items
      WHERE event_slug = ${slug}
      ORDER BY created_at ASC
    `;
    const mapped = rows.map((r) => ({
      id: r.id,
      teks: r.teks,
      selesai: Boolean(r.selesai),
      createdAt: r.created_at,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat checklist." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const teks = String(body.teks ?? "").trim();
    if (!slug || !teks) {
      return NextResponse.json(
        { error: "Slug acara dan teks persiapan wajib diisi." },
        { status: 400 }
      );
    }
    const id = makeServerId("cek");

    if (getSheetsWebAppUrl()) {
      const created = await sheetsPost("checklist", "create", {
        id,
        slug,
        teks,
        selesai: false,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json(created);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      INSERT INTO checklist_items (id, event_slug, teks, selesai)
      VALUES (${id}, ${slug}, ${teks}, FALSE)
      RETURNING id, teks, selesai, created_at
    `;
    return NextResponse.json({
      id: row.id,
      teks: row.teks,
      selesai: Boolean(row.selesai),
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah checklist." },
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
      return NextResponse.json({ error: "Slug dan ID item wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      const updated = await sheetsPost("checklist", "update", {
        id,
        slug,
        ...(body.teks !== undefined ? { teks: String(body.teks).trim() } : {}),
        ...(body.selesai !== undefined ? { selesai: Boolean(body.selesai) } : {}),
      });
      return NextResponse.json(updated);
    }

    const sql = getNeonSql();
    const [existing] = await sql`
      SELECT id, teks, selesai, created_at
      FROM checklist_items
      WHERE id = ${id} AND event_slug = ${slug}
    `;
    if (!existing) {
      return NextResponse.json({ error: "Item tidak ditemukan." }, { status: 404 });
    }
    const teks = body.teks !== undefined ? String(body.teks).trim() : existing.teks;
    const selesai =
      body.selesai !== undefined ? Boolean(body.selesai) : Boolean(existing.selesai);

    const [row] = await sql`
      UPDATE checklist_items
      SET teks = ${teks}, selesai = ${selesai}
      WHERE id = ${id} AND event_slug = ${slug}
      RETURNING id, teks, selesai, created_at
    `;
    return NextResponse.json({
      id: row.id,
      teks: row.teks,
      selesai: Boolean(row.selesai),
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui checklist." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim().toLowerCase();
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!slug || !id) {
      return NextResponse.json({ error: "Slug dan ID item wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      await sheetsPost("checklist", "delete", { id, slug });
      return NextResponse.json({ ok: true });
    }

    const sql = getNeonSql();
    await sql`DELETE FROM checklist_items WHERE id = ${id} AND event_slug = ${slug}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus checklist." },
      { status: 500 }
    );
  }
}
