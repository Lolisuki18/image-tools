import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";

export function renderAppIcon(size: number) {
  const imagePath = join(process.cwd(), "public", "logo.jpg");
  const imageBuf = readFileSync(imagePath);
  const src = `data:image/jpeg;base64,${imageBuf.toString("base64")}`;

  return new ImageResponse(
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
        {/* ImageResponse (satori) chỉ render được <img> thuần, không dùng được next/image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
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
    </div>,
    { width: size, height: size }
  );
}
