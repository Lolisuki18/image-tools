import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";

/** Dùng chung cho icon.tsx (favicon), apple-icon.tsx và route icon-512 (cho
 * manifest PWA) — cả 3 chỉ khác kích thước, cùng 1 cách bo góc squircle từ
 * logo.jpg gốc. */
export function renderAppIcon(size: number) {
  const imagePath = join(process.cwd(), "public", "logo.jpg");
  const imageBuf = readFileSync(imagePath);
  const src = `data:image/jpeg;base64,${imageBuf.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "24%",
            overflow: "hidden",
            display: "flex",
          }}
        >
          <img
            src={src}
            alt=""
            style={{
              width: "110%",
              height: "110%",
              objectFit: "cover",
              marginLeft: "-5%",
              marginTop: "-5%",
            }}
          />
        </div>
      </div>
    ),
    { width: size, height: size }
  );
}
