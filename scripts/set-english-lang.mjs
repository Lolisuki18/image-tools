// Layout gốc luôn ghi lang="vi" (trang tĩnh không biết URL). Tách hai layout gốc thì đổi ngôn
// ngữ sẽ tải lại cả trang và mất việc đang làm, nên sửa thẳng HTML của /en sau khi build.
import { globSync, readFileSync, writeFileSync } from "node:fs";

const files = globSync([".next/server/app/en.html", ".next/server/app/en/**/*.html"]);
let changed = 0;
for (const file of files) {
  const html = readFileSync(file, "utf8");
  const english = html.replace('<html lang="vi"', '<html lang="en"');
  if (english === html) continue;
  writeFileSync(file, english);
  changed++;
}
console.log(`[set-english-lang] ${changed}/${files.length} pages`);
