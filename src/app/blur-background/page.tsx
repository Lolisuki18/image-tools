import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BlurBackgroundPageContent from "@/components/blur-background/BlurBackgroundPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Làm mờ nền ảnh bằng AI, chỉnh lại tức thì",
  description:
    "AI tự nhận diện chủ thể và làm mờ nền như ảnh chân dung, chạy ngay trên trình duyệt. Đổi độ mờ là xử lý lại tức thì, không upload ảnh. Miễn phí, không giới hạn.",
  path: "/blur-background",
});

export default function BlurBackgroundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Làm mờ nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BlurBackgroundPageContent />
    </div>
  );
}
