import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import UpscaleImagePageContent from "@/components/upscale-image/UpscaleImagePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Làm nét, phóng to ảnh bằng AI — Gấp 4 lần",
  description:
    "AI Real-ESRGAN làm nét và tăng độ phân giải ảnh nhỏ, mờ lên 4 lần, chạy ngay trên trình duyệt. Hợp với ảnh cũ, ảnh chụp màn hình. Miễn phí, không upload ảnh.",
  path: "/upscale-image",
});

export default function UpscaleImagePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Làm nét & Phóng to ảnh (AI)"
        categoryName={CATEGORY_DISPLAY_NAME.ai}
      />
      <UpscaleImagePageContent />
    </div>
  );
}
