import type { Metadata } from "next";
import { Upload, ArrowLeftRight, RotateCw, Download, FileStack, Trash2, ShieldCheck } from "lucide-react";
import { PdfMergeTool } from "@/components/pdf-merge/PdfMergeToolClient";
import { tools, CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: Upload,
    title: "Tải PDF lên",
    description: "Tải lên một hoặc nhiều file PDF, mỗi trang hiện thành ảnh thu nhỏ.",
  },
  {
    icon: ArrowLeftRight,
    title: "Sắp xếp trang",
    description: "Dùng nút mũi tên trái/phải trên mỗi trang để đổi thứ tự.",
  },
  {
    icon: RotateCw,
    title: "Xoay & xóa trang",
    description: "Xoay trang bị lệch hoặc xóa (loại bỏ) trang không cần.",
  },
  {
    icon: Download,
    title: "Tải PDF đã ghép",
    description: "Nhấn \"Tải PDF đã ghép\" để tải về file kết quả duy nhất.",
  },
];

const features = [
  {
    icon: FileStack,
    title: "Gộp nhiều file thành 1",
    description: "Ghép nhiều file PDF rời rạc (trang quét, nhiều chương tài liệu) thành một file hoàn chỉnh.",
  },
  {
    icon: Trash2,
    title: "Sắp xếp, xoay, xóa trang",
    description: "Tùy chỉnh thứ tự, xoay trang lệch chiều, loại bỏ trang không cần trước khi tải về.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description: "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — file không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

export const metadata: Metadata = {
  title: "Ghép PDF online miễn phí — Gộp, xoay, xóa trang PDF",
  description:
    "Ghép nhiều file PDF thành một, sắp xếp lại, xoay và xóa trang ngay trên trình duyệt. Miễn phí, không upload lên máy chủ.",
};

const faqs = [
  {
    question: "File PDF của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình ghép, xoay, xóa trang diễn ra ngay trên trình duyệt của bạn (client-side). File không được gửi lên bất kỳ máy chủ nào, kể cả máy chủ của trang này.",
  },
  {
    question: "\"Cắt trang\" trong công cụ này nghĩa là gì?",
    answer:
      "Là loại bỏ hẳn trang đó ra khỏi file PDF kết quả — không phải cắt xén vùng nội dung hiển thị trên trang. Bấm icon thùng rác trên trang muốn bỏ, trang đó sẽ không xuất hiện trong file ghép cuối cùng.",
  },
  {
    question: "Tôi có thể thay đổi thứ tự các trang không?",
    answer:
      "Có, dùng 2 nút mũi tên trái/phải trên mỗi trang để di chuyển nó tới vị trí mong muốn. Công cụ cố tình không dùng kéo-thả để đảm bảo hoạt động ổn định trên mọi trình duyệt và thiết bị.",
  },
  {
    question: "Công cụ có hỗ trợ file PDF có mật khẩu không?",
    answer:
      "Chưa hỗ trợ. Nếu file PDF được bảo vệ bằng mật khẩu, công cụ sẽ báo lỗi và bỏ qua file đó — các file khác trong cùng lượt tải lên vẫn được xử lý bình thường. Vui lòng gỡ mật khẩu trước khi tải lên.",
  },
  {
    question: "Có giới hạn số trang hay dung lượng file không?",
    answer:
      "Có, để đảm bảo trình duyệt xử lý mượt: tối đa 50MB mỗi file và tối đa 200 trang tổng cộng trên toàn bộ lưới. Đây là giới hạn an toàn có thể điều chỉnh trong tương lai.",
  },
];

const otherTools = tools.filter((tool) => tool.slug !== "merge-pdf" && tool.available).slice(0, 3);

export default function GhepPdfPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Ghép PDF" categoryName={CATEGORY_DISPLAY_NAME.document} />

      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        Ghép PDF online miễn phí —{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          xử lý ngay trên trình duyệt
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Tải lên một hoặc nhiều file PDF, sắp xếp lại, xoay và xóa trang không cần, rồi tải về
        một file PDF duy nhất. Xử lý hoàn toàn trên trình duyệt — file không rời khỏi thiết bị
        của bạn.
      </p>

      <div className="mt-8">
        <PdfMergeTool />
      </div>

      {/* About */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ ghép PDF này dùng để làm gì?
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
