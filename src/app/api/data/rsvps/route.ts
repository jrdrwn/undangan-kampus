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
      const data = await sheetsGet("rsvps", { slug });
      return NextResponse.json(data);
    }

    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, nama, jumlah_orang, status, pesan, created_at
      FROM rsvps
      WHERE event_slug = ${slug}
      ORDER BY created_at DESC
    `;
    const mapped = rows.map((r) => ({
      id: r.id,
      nama: r.nama,
      jumlahOrang: Number(r.jumlah_orang),
      status: r.status,
      pesan: r.pesan ?? "",
      createdAt: r.created_at,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat RSVP." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug ?? "").trim().toLowerCase();
    const nama = String(body.nama ?? "").trim();
    const status = body.status === "tidak_hadir" ? "tidak_hadir" : "hadir";
    if (!slug || !nama) {
      return NextResponse.json({ error: "Slug acara dan nama wajib diisi." }, { status: 400 });
    }
    const jumlahOrang =
      status === "hadir" ? Math.max(1, Number(body.jumlahOrang) || 1) : 0;
    const pesan = String(body.pesan ?? "").trim();
    const id = makeServerId("rsvp");

    if (getSheetsWebAppUrl()) {
      const created = await sheetsPost("rsvps", "create", {
        id,
        slug,
        nama,
        jumlahOrang,
        status,
        pesan,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json(created);
    }

    const sql = getNeonSql();
    const [row] = await sql`
      INSERT INTO rsvps (id, event_slug, nama, jumlah_orang, status, pesan)
      VALUES (${id}, ${slug}, ${nama}, ${jumlahOrang}, ${status}, ${pesan})
      RETURNING id, nama, jumlah_orang, status, pesan, created_at
    `;

    return NextResponse.json({
      id: row.id,
      nama: row.nama,
      jumlahOrang: Number(row.jumlah_orang),
      status: row.status,
      pesan: row.pesan ?? "",
      createdAt: row.created_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan RSVP." },
      { status: 500 }
    );
  }
}
