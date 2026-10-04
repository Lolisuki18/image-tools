import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RemoveLogoPageContent from "@/components/remove-logo/RemoveLogoPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Xóa logo, vật thể khỏi ảnh bằng AI — Miễn phí",
  description:
    "AI inpainting chạy ngay trên trình duyệt: kéo khung lên logo hoặc vật thể cần xóa, AI tự vẽ lại nền hòa hợp. Miễn phí, không giới hạn, ảnh không rời máy bạn.",
  path: "/remove-logo",
});

export default function RemoveLogoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Xóa Logo / Vật thể (AI)"
        categoryName={CATEGORY_DISPLAY_NAME.ai}
      />
      <RemoveLogoPageContent />
    </div>
  );
}
