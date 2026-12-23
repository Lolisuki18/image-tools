import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";

export const runtime = "nodejs";
export const alt = "Picsmith — Free image & PDF tools in your browser";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHIPS = ["No upload", "No limits", "No sign-up"];

export default function OpengraphImage() {
  const logo = readFileSync(join(process.cwd(), "public", "logo.jpg"));
  const logoSrc = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 90px",
        color: "white",
        background: "linear-gradient(135deg, #0b1226 0%, #1d4ed8 60%, #0ea5e9 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt=""
          width={132}
          height={132}
          style={{ borderRadius: 32, marginRight: 36 }}
        />
        <div
          style={{ display: "flex", fontSize: 128, fontWeight: 800, letterSpacing: -3 }}
        >
          Picsmith
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 44, fontSize: 48, fontWeight: 600 }}>
        Free image & PDF tools that run 100% in your browser
      </div>
      <div style={{ display: "flex", marginTop: 40 }}>
        {CHIPS.map((chip) => (
          <div
            key={chip}
            style={{
              display: "flex",
              marginRight: 18,
              padding: "10px 26px",
              fontSize: 30,
              borderRadius: 999,
              background: "rgba(255,255,255,0.18)",
              border: "2px solid rgba(255,255,255,0.35)",
            }}
          >
            {chip}
          </div>
        ))}
      </div>
    </div>,
    size
  );
}
