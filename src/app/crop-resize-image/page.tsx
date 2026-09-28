import type { Metadata } from "next";
import { Crop, Ruler, Download, ImageDown, Maximize, ShieldCheck } from "lucide-react";
import { CropResizeTool } from "@/components/crop-resize/CropResizeToolClient";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Crop,
    title: "Chọn tỷ lệ cắt",
    description: "Chọn tỷ lệ 16:9, 1:1, 4:3 hoặc \"Tự do\" rồi kéo khung tới vùng muốn giữ lại.",
  },
  {
    icon: Ruler,
    title: "Thu nhỏ kích thước",
    description: "Tùy chọn thêm mốc thu nhỏ kích thước (1920px, 1280px, 1080px, 720px).",
  },
  {
    icon: ImageDown,
    title: "Xử lý ảnh",
    description: "Nhấn \"Cắt & Xử lý ảnh\" để công cụ xuất ảnh theo lựa chọn.",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải ảnh đã cắt/thu nhỏ về máy, giữ nguyên định dạng gốc.",
  },
];

const features = [
  {
    icon: Crop,
    title: "Tỷ lệ chuẩn & tự do",
    description: "Cắt theo tỷ lệ phổ biến 16:9, 1:1, 4:3 cho avatar, thumbnail, hoặc cắt tự do theo ý muốn.",
  },
  {
    icon: Maximize,
    title: "Chỉ thu nhỏ, không phóng to",
    description: "Thu nhỏ về các mốc kích thước phổ biến để giảm dung lượng — không bao giờ phóng to làm vỡ nét ảnh.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh không rời khỏi thiết bị, không giới hạn lượt dùng.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Cắt & Thu nhỏ ảnh online miễn phí — Crop, Resize theo tỷ lệ 16:9, 1:1, 4:3",
  description:
    "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước (vd 4K xuống 1080p) ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình cắt và thu nhỏ ảnh diễn ra ngay trên trình duyệt của bạn (client-side). Ảnh không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "Cắt/thu nhỏ ảnh có làm giảm chất lượng không?",
    answer:
      "Cắt ảnh không làm giảm chất lượng vùng được giữ lại. Nếu bạn chọn thêm thu nhỏ kích thước, ảnh JPG/WebP sẽ được xuất lại ở chất lượng cao (92%) để giữ độ nét tốt nhất có thể ở kích thước mới.",
  },
  {
    question: "Tôi có thể phóng to ảnh lên kích thước lớn hơn không?",
    answer:
      "Không. Công cụ chỉ hỗ trợ thu nhỏ (giảm kích thước), không bao giờ phóng to — phóng to ảnh bằng cách nội suy chỉ làm ảnh bị mờ/vỡ nét chứ không thêm chi tiết thật.",
  },
  {
    question: "Ảnh xuất ra sẽ ở định dạng gì?",
    answer:
      "Ảnh kết quả luôn giữ nguyên định dạng gốc — JPG ra JPG, PNG ra PNG (giữ nguyên nền trong suốt), WebP ra WebP. Nếu muốn đổi sang định dạng khác, dùng thêm công cụ Đổi định dạng ảnh.",
  },
  {
    question: "\"Tự do\" trong phần chọn tỷ lệ nghĩa là gì?",
    answer:
      "Là chế độ cắt không ràng buộc tỷ lệ cố định — bạn có thể kéo khung cắt thành bất kỳ hình chữ nhật nào theo ý muốn, thay vì bị khóa theo 16:9, 1:1 hay 4:3.",
  },
  {
    question: "Ảnh của tôi có bị lưu lại trên trang này không?",
    answer:
      "Không. Ảnh chỉ tồn tại tạm thời trong bộ nhớ trình duyệt của bạn trong lúc chỉnh sửa và biến mất khi bạn đóng hoặc tải lại trang.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "crop-resize-image" && tool.available)
  .slice(0, 3);

export default function CatThuNhoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Crop & Resize ảnh" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Cắt & Thu nhỏ ảnh online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Cắt ảnh theo tỷ lệ chuẩn (16:9, 1:1, 4:3) hoặc tự do, và thu nhỏ kích thước (ví dụ 4K
        xuống 1080p) trước khi đăng bài hoặc gửi đi. Không bao giờ phóng to, xử lý hoàn toàn
        trên trình duyệt.
      </p>

      <div className="mt-8">
        <CropResizeTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ Crop & Resize này dùng để làm gì?
        </h2>
        <ToolFeatureGrid features={features} />
      </section>

      {/* How to use */}
      <StepGuide steps={steps} />

      {/* FAQ */}
      <ToolFaqSection faqs={faqs} />

      {/* Related Tools */}
      <RelatedToolsSection tools={otherTools} />
    </div>
  );
}
