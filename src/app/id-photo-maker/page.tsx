import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import IdPhotoMakerPageContent from "@/components/id-photo-maker/IdPhotoMakerPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Tạo ảnh thẻ 3×4, 4×6 online miễn phí — Nền trắng, nền xanh",
  description:
    "Tạo ảnh thẻ 3×4, 4×6, 2×3, ảnh visa từ ảnh chụp thường: tự tách nền, đổi nền trắng hoặc xanh, xếp sẵn tờ in. Miễn phí, xử lý trên trình duyệt.",
  path: "/id-photo-maker",
});

export default function IdPhotoMakerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Tạo ảnh thẻ" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <IdPhotoMakerPageContent />
    </div>
  );
}
