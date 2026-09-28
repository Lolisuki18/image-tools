import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BlurBackgroundPageContent from "@/components/blur-background/BlurBackgroundPageContent";

export const metadata: Metadata = {
  title: "Làm mờ nền ảnh online miễn phí — Hiệu ứng chụp chân dung bằng AI",
  description:
    "AI tự động nhận diện chủ thể và làm mờ nền phía sau như ảnh chụp chân dung chuyên nghiệp, ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

export default function BlurBackgroundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Làm mờ nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BlurBackgroundPageContent />
    </div>
  );
}
