import { NextRequest, NextResponse } from "next/server";
import { getSheetsWebAppUrl } from "@/lib/data-layer/server-db";
import { sheetsGet } from "@/lib/data-layer/sheets-client";
import { verifyLocalLicense } from "@/lib/license-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { valid: false, error: "Mohon masukkan kode lisensi." },
        { status: 400 }
      );
    }

    if (code === "123456") {
      return NextResponse.json(
        {
          valid: false,
          error:
            "123456 adalah PIN untuk mencoba demo dashboard, bukan kode lisensi. Kode lisensi berformat BIASA-XXXX-XXXX atau PLUS-XXXX-XXXX yang dikirim setelah order di Lynk.id.",
        },
        { status: 400 }
      );
    }

    if (getSheetsWebAppUrl()) {
      const result = await sheetsGet<{
        valid: boolean;
        paket?: "biasa" | "plus";
        error?: string;
      }>("license_verify", { code });
      if (!result.valid) {
        return NextResponse.json(
          { valid: false, error: result.error || "Kode lisensi tidak valid." },
          { status: 400 }
        );
      }
      return NextResponse.json({
        valid: true,
        code,
        paket: result.paket === "plus" ? "plus" : "biasa",
      });
    }

    const local = verifyLocalLicense(code);
    if (!local.valid) {
      return NextResponse.json(
        { valid: false, error: local.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code,
      paket: local.paket,
    });
  } catch (err) {
    return NextResponse.json(
      {
        valid: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal memeriksa kode lisensi.",
      },
      { status: 500 }
    );
  }
}
