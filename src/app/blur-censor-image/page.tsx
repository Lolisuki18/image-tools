import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CensorBlurPageContent from "@/components/censor-blur/CensorBlurPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Làm mờ, che thông tin nhạy cảm trong ảnh",
  description:
    "Kéo khung để làm mờ hoặc pixelate vùng nhạy cảm (số tài khoản, tên, số tiền...) trong ảnh trước khi chia sẻ. Xử lý trên trình duyệt, không upload lên server.",
  path: "/blur-censor-image",
});

export default function CheMoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Làm mờ / Che nhạy cảm"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <CensorBlurPageContent />
    </div>
  );
}
