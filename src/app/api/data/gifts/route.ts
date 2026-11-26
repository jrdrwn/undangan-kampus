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
      const data = await sheetsGet("gifts", { slug });
      return NextResponse.json(data);
    }

    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, nama_pemberi, bentuk, jumlah_atau_keterangan, created_at
      FROM gifts
      WHERE event_slug = ${slug}
      ORDER BY created_at DESC
    `;
    const mapped = rows.map((r) => ({
      id: r.id,
      namaPemberi: r.nama_pemberi,
      bentuk: r.bentuk,
      jumlahAtauKeterangan: r.jumlah_atau_keterangan,
      createdAt: r.created_at,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat catatan amplop." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const namaPemberi = String(body.namaPemberi ?? "").trim();
    const bentuk = String(body.bentuk ?? "").trim();
    const jumlahAtauKeterangan = String(body.jumlahAtauKeterangan ?? "").trim();
    if (!slug || !namaPemberi || !bentuk || !jumlahAtauKeterangan) {
      return NextResponse.json(
        { error: "Semua kolom catatan amplop wajib diisi." },
        { status: 400 }
      );
    }
    const id = makeServerId("amplop");

    if (getSheetsWebAppUrl()) {
      const created = await sheetsPost("gifts", "create", {
        id,
        slug,
        namaPemberi,
        bentuk,
        jumlahAtauKeterangan,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json(created);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      INSERT INTO gifts (id, event_slug, nama_pemberi, bentuk, jumlah_atau_keterangan)
      VALUES (${id}, ${slug}, ${namaPemberi}, ${bentuk}, ${jumlahAtauKeterangan})
      RETURNING id, nama_pemberi, bentuk, jumlah_atau_keterangan, created_at
    `;
    return NextResponse.json({
      id: row.id,
      namaPemberi: row.nama_pemberi,
      bentuk: row.bentuk,
      jumlahAtauKeterangan: row.jumlah_atau_keterangan,
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan catatan." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim().toLowerCase();
    const id = req.nextUrl.searchParams.get("id")?.trim();
    if (!slug || !id) {
      return NextResponse.json({ error: "Slug dan ID catatan wajib diisi." }, { status: 400 });
    }

    if (getSheetsWebAppUrl()) {
      await sheetsPost("gifts", "delete", { id, slug });
      return NextResponse.json({ ok: true });
    }

    const sql = getNeonSql();
    await sql`DELETE FROM gifts WHERE id = ${id} AND event_slug = ${slug}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus catatan." },
      { status: 500 }
    );
  }
}
