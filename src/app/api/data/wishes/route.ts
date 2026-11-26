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
    const includeAll = req.nextUrl.searchParams.get("all") === "1";

    if (getSheetsWebAppUrl()) {
      const data = await sheetsGet("wishes", {
        slug,
        all: includeAll ? "1" : "0",
      });
      return NextResponse.json(data);
    }

    const sql = getNeonSql();
    const rows = includeAll
      ? await sql`
          SELECT id, nama, ucapan, tampil, created_at
          FROM wishes
          WHERE event_slug = ${slug}
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, nama, ucapan, tampil, created_at
          FROM wishes
          WHERE event_slug = ${slug} AND tampil = TRUE
          ORDER BY created_at DESC
        `;
    const mapped = rows.map((r) => ({
      id: r.id,
      nama: r.nama,
      ucapan: r.ucapan,
      tampil: Boolean(r.tampil),
      createdAt: r.created_at,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat ucapan." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const nama = String(body.nama ?? "").trim();
    const ucapan = String(body.ucapan ?? "").trim();
    if (!slug || !nama || !ucapan) {
      return NextResponse.json(
        { error: "Slug acara, nama, dan ucapan wajib diisi." },
        { status: 400 }
      );
    }
    const id = makeServerId("ucapan");

    if (getSheetsWebAppUrl()) {
      const created = await sheetsPost("wishes", "create", {
        id,
        slug,
        nama,
        ucapan,
        tampil: true,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json(created);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      INSERT INTO wishes (id, event_slug, nama, ucapan, tampil)
      VALUES (${id}, ${slug}, ${nama}, ${ucapan}, TRUE)
      RETURNING id, nama, ucapan, tampil, created_at
    `;
    return NextResponse.json({
      id: row.id,
      nama: row.nama,
      ucapan: row.ucapan,
      tampil: Boolean(row.tampil),
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengirim ucapan." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const id = String(body.id ?? "").trim();
    const tampil = Boolean(body.tampil);
    if (!slug || !id) {
      return NextResponse.json({ error: "Slug dan ID ucapan wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      const updated = await sheetsPost("wishes", "update", {
        id,
        slug,
        tampil,
      });
      return NextResponse.json(updated);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      UPDATE wishes SET tampil = ${tampil}
      WHERE id = ${id} AND event_slug = ${slug}
      RETURNING id, nama, ucapan, tampil, created_at
    `;
    if (!row) {
      return NextResponse.json({ error: "Ucapan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      id: row.id,
      nama: row.nama,
      ucapan: row.ucapan,
      tampil: Boolean(row.tampil),
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui ucapan." },
      { status: 500 }
    );
  }
}
