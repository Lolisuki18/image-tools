import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RemoveLogoPageContent from "@/components/remove-logo/RemoveLogoPageContent";

export const metadata: Metadata = {
  title: "Xóa Logo / Vật thể bằng AI online miễn phí — Inpainting tự động",
  description:
    "Kéo khung lên logo, watermark hoặc vật thể cần xóa, AI inpainting tự vẽ lại nền hòa hợp xung quanh, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function RemoveLogoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa Logo / Vật thể (AI)" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <RemoveLogoPageContent />
    </div>
  );
}
