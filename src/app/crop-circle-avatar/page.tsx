import type { Metadata } from "next";
import { Crop, Palette, Download, CircleUserRound, PaintBucket, ShieldCheck } from "lucide-react";
import { AvatarCropTool } from "@/components/avatar-crop/AvatarCropToolClient";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Crop,
    title: "Chọn vùng vuông",
    description: "Tải ảnh lên và kéo khung vuông tới vùng bạn muốn giữ lại (thường là khuôn mặt).",
  },
  {
    icon: Palette,
    title: "Chọn màu nền & viền",
    description: "Chọn màu nền pastel (hoặc để trong suốt) và bật/tắt viền trắng.",
  },
  {
    icon: CircleUserRound,
    title: "Chọn kích thước",
    description: "Chọn kích thước xuất ra rồi bấm \"Tạo ảnh đại diện tròn\".",
  },
  {
    icon: Download,
    title: "Tải kết quả",
    description: "Tải ảnh PNG kết quả về máy, dùng ngay làm ảnh đại diện.",
  },
];

const features = [
  {
    icon: CircleUserRound,
    title: "Tự chọn vùng, không đoán mò",
    description: "Bạn tự tay kéo khung vuông tới đúng khuôn mặt muốn giữ lại, thay vì để tool tự crop giữa ảnh có thể sai vị trí.",
  },
  {
    icon: PaintBucket,
    title: "Nền pastel & viền tùy chọn",
    description: "Bộ màu nền pastel và viền trắng có sẵn — hoặc để nền trong suốt, xuất PNG dùng được trên mọi nền tảng.",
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
  title: "Cắt ảnh đại diện tròn online miễn phí — Avatar tròn có màu nền, viền",
  description:
    "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh, xuất PNG nền trong suốt. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
};

const faqs = [
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình chọn vùng vuông và bo tròn diễn ra ngay trên trình duyệt của bạn (client-side), ảnh không được gửi lên bất kỳ máy chủ nào.",
  },
  {
    question: "Vì sao phải chọn vùng vuông trước khi bo tròn?",
    answer:
      "Ảnh đại diện tròn cần phần nội dung có tỷ lệ 1:1 mới không bị méo khi cắt thành hình tròn — bước chọn vùng vuông giúp bạn tự tay chọn đúng phần khuôn mặt/chi tiết muốn giữ lại, thay vì tool tự động crop giữa ảnh có thể sai vị trí.",
  },
  {
    question: "Không chọn màu nền thì ảnh xuất ra sẽ như thế nào?",
    answer:
      "Ảnh sẽ là file PNG có nền trong suốt xung quanh vòng tròn, phù hợp để dùng làm ảnh đại diện trên nền bất kỳ (Facebook, Zalo, Discord...).",
  },
  {
    question: "Tôi có thể chỉnh kích thước hoặc màu viền tùy ý không?",
    answer:
      "Hiện tại công cụ cung cấp một bộ màu nền pastel và bật/tắt viền trắng có sẵn để giữ giao diện đơn giản, chưa hỗ trợ tùy chỉnh độ dày/màu viền chi tiết.",
  },
  {
    question: "Ảnh xuất ra có bị giảm chất lượng không?",
    answer:
      "Không đáng kể — ảnh được mã hóa lại dạng PNG (không nén mất dữ liệu) ở kích thước bạn chọn, và công cụ không bao giờ phóng to ảnh vượt quá kích thước gốc đã cắt.",
  },
  {
    question: "Tôi có thể dùng ảnh JPG hoặc WebP làm ảnh đại diện không?",
    answer:
      "Có, bạn tải lên JPG, PNG hoặc WebP đều được — ảnh kết quả luôn xuất ra dạng PNG để giữ được nền trong suốt của vòng tròn.",
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "crop-circle-avatar" && tool.available).slice(0, 3);

export default function BoGocAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Cắt ảnh đại diện tròn" categoryName={CATEGORY_DISPLAY_NAME.image} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Cắt ảnh đại diện tròn —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          có màu nền &amp; viền đẹp
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Chọn vùng vuông rồi bo tròn tự động, thêm màu nền pastel hoặc viền quanh ảnh — làm ảnh đại
        diện chuyên nghiệp cho CV, mạng xã hội chỉ trong vài giây. Xử lý hoàn toàn trên trình
        duyệt, không upload lên server.
      </p>

      <div className="mt-8">
        <AvatarCropTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ cắt ảnh đại diện tròn này dùng để làm gì?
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
