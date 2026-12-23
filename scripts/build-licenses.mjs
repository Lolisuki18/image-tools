// Gom giấy phép của model, phông và mọi thư viện chạy thật (kể cả thư viện con) vào
// public/third-party-licenses.txt, được link ở chân trang.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { packages } = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
const parts = [readFileSync(join(root, "THIRD_PARTY_NOTICES.txt"), "utf8")];

for (const [path, info] of Object.entries(packages)) {
  const dir = join(root, path);
  if (!path || info.dev || info.devOptional || info.optional || !existsSync(dir))
    continue;
  const { name, version, license, homepage } = JSON.parse(
    readFileSync(join(dir, "package.json"), "utf8")
  );
  const texts = readdirSync(dir, { withFileTypes: true })
    .filter((f) => f.isFile() && /^(licen[cs]e|notice|copying)/i.test(f.name))
    .map((f) => readFileSync(join(dir, f.name), "utf8").trim());
  parts.push(
    [`${name} ${version} (${license})`, homepage, "", ...texts]
      .filter((x) => x != null)
      .join("\n")
  );
}

writeFileSync(
  join(root, "public", "third-party-licenses.txt"),
  parts.join(`\n\n${"=".repeat(44)}\n`)
);
console.log(`[build-licenses] ${parts.length - 1} packages`);
