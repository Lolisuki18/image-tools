// Model tìm khuôn mặt cho công cụ ảnh thẻ (src/lib/findHead.ts), phục vụ từ chính site.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(projectRoot, "node_modules", "@vladmandic", "face-api", "model");
const destDir = join(projectRoot, "public", "vendor", "face");

try {
  mkdirSync(destDir, { recursive: true });
  for (const model of ["tiny_face_detector_model", "face_landmark_68_tiny_model"]) {
    for (const file of [`${model}.bin`, `${model}-weights_manifest.json`]) {
      copyFileSync(join(sourceDir, file), join(destDir, file));
    }
  }
  console.log("[copy-face-models] copied face models to public/vendor/face/");
} catch (error) {
  console.warn("[copy-face-models] failed to copy:", error.message);
}
