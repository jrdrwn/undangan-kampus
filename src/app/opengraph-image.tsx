import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "Undangan Digital Acara Kampus — Wisuda, Sempro, Semhas & Sidang Akhir";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#15263B",
          padding: "36px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#1A2E47",
            border: "2px solid rgba(212, 182, 132, 0.45)",
            padding: "56px 72px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              color: "#D4B684",
              fontSize: "20px",
              letterSpacing: "6px",
              textTransform: "uppercase",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            <span>WISUDA · SEMPRO · SEMHAS · SIDANG AKHIR</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: "84px",
                height: "84px",
                borderRadius: "9999px",
                border: "2px solid #D4B684",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#D4B684",
                fontSize: "30px",
                letterSpacing: "4px",
                marginBottom: "28px",
              }}
            >
              UK
            </div>

            <div
              style={{
                color: "#F7F4EE",
                fontSize: "58px",
                lineHeight: 1.15,
                maxWidth: "900px",
              }}
            >
              Undangan Digital Acara Kampus
            </div>

            <div
              style={{
                color: "#C4CCD6",
                fontSize: "24px",
                marginTop: "20px",
                fontFamily: "sans-serif",
                maxWidth: "820px",
                lineHeight: 1.4,
              }}
            >
              Nama tamu personal WhatsApp, Google Maps, hitung mundur, lagu
              latar, RSVP, ucapan, dan dashboard tamu.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "24px",
              color: "#D4B684",
              fontSize: "18px",
              letterSpacing: "3px",
              textTransform: "uppercase",
              fontFamily: "sans-serif",
              borderTop: "1px solid rgba(212, 182, 132, 0.35)",
              paddingTop: "22px",
            }}
          >
            <span>Ivory Classic</span>
            <span>·</span>
            <span>Midnight Gold</span>
            <span>·</span>
            <span>Almamater Maroon</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
