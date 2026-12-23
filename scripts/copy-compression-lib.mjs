// browser-image-compression nạp chính nó trong Web Worker bằng importScripts, mặc định từ
// CDN jsdelivr. Copy bản trong node_modules ra public/ để không gọi bên thứ ba
// (xem src/lib/imageCompress.ts).
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const fileName = "browser-image-compression.js";
const destDir = join(projectRoot, "public", "vendor");

try {
  mkdirSync(destDir, { recursive: true });
  copyFileSync(
    join(projectRoot, "node_modules", "browser-image-compression", "dist", fileName),
    join(destDir, fileName)
  );
  console.log(
    "[copy-compression-lib] copied browser-image-compression to public/vendor/"
  );
} catch (error) {
  console.warn("[copy-compression-lib] failed to copy:", error.message);
}
