import { notFound } from "next/navigation";

// URL /en/... lạ: render theo yêu cầu để trang 404 hiện đúng tiếng Anh (trang 404 dựng sẵn là
// bản tiếng Việt, sẽ lệch nội dung khi hydrate).
export const dynamic = "force-dynamic";

export default function EnglishNotFound() {
  notFound();
}
