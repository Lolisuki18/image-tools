import type { Metadata } from "next";
import { Landmark, Palette, ShieldCheck, ListChecks, PencilLine, Download } from "lucide-react";
import { QRCodeTool } from "@/components/qr-code/QRCodeToolClient";
import { tools } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import StepGuide from "@/components/ui/StepGuide";

const steps = [
  {
    icon: ListChecks,
    title: "Chọn loại mã QR",
    description: "VietQR chuyển khoản, Wi-Fi, vCard, đường dẫn... tùy nhu cầu.",
  },
  {
    icon: PencilLine,
    title: "Nhập thông tin",
    description: "Điền dữ liệu tương ứng (số tài khoản, mật khẩu Wi-Fi, liên kết...).",
  },
  {
    icon: Palette,
    title: "Tùy chỉnh giao diện",
    description: "Đổi màu, kiểu chấm, mắt định vị, chèn logo thương hiệu nếu muốn.",
  },
  {
    icon: Download,
    title: "Tải file",
    description: "Xuất file PNG chất lượng cao hoặc SVG vector để in ấn.",
  },
];

export const metadata: Metadata = {
  title: "Tạo mã QR Code online miễn phí — Hỗ trợ VietQR, Wi-Fi, vCard, Logo",
  description:
    "Tạo mã QR Code trực tuyến nhanh chóng, bảo mật tuyệt đối 100% trên trình duyệt. Hỗ trợ VietQR chuyển khoản NAPAS, kết nối Wi-Fi, danh thiếp vCard, tùy chỉnh màu sắc và tải file SVG/PNG.",
};

const faqs = [
  {
    question: "Mã QR chuyển khoản VietQR tạo ở đây có an toàn không?",
    answer:
      "Tuyệt đối an toàn. Toàn bộ chuỗi mã VietQR được tính toán theo chuẩn EMVCo và kiểm tra mã CRC16-CCITT ngay trên trình duyệt của bạn (100% Client-side). Công cụ không sử dụng máy chủ trung gian và không lưu trữ bất kỳ số tài khoản hay thông tin chuyển khoản nào của bạn.",
  },
  {
    question: "Quét mã Wi-Fi có tự động kết nối được không?",
    answer:
      "Có. Khi người dùng mở ứng dụng Camera trên iPhone (iOS) hoặc Android để quét mã QR Wi-Fi, thiết bị sẽ tự động nhận diện và hiển thị thông báo 'Kết nối vào mạng Wi-Fi này?'. Chỉ cần bấm đồng ý là máy sẽ tự động kết nối mà không cần nhập mật khẩu thủ công.",
  },
  {
    question: "Tại sao nên tải file vector SVG thay vì PNG khi in ấn?",
    answer:
      "File SVG là định dạng đồ họa vector toán học, có thể phóng to vô hạn (lên kích thước biển quảng cáo, backdrop sự kiện, áo thun, namecard) mà không bao giờ bị vỡ hạt hay mờ nét. Nếu bạn chỉ dùng để gửi qua mạng xã hội, màn hình điện thoại thì ảnh PNG chất lượng cao là đủ.",
  },
  {
    question: "Tại sao mã QR nền tối / chấm sáng có thể khó quét?",
    answer:
      "Theo tiêu chuẩn quốc tế ISO/IEC 18004, hầu hết cảm biến máy ảnh và thuật toán giải mã QR đều mặc định tìm kiếm các chấm tối trên nền sáng (Dark modules on Light background). Khi đảo ngược (nền đen chấm trắng), một số máy ảnh hoặc app ngân hàng đời cũ sẽ không nhận diện được.",
  },
  {
    question: "Chèn logo vào giữa có làm mã QR bị lỗi không?",
    answer:
      "Không. Khi bạn chèn logo, công cụ sẽ tự động kích hoạt mức sửa lỗi tối đa (Level H - cho phép khôi phục tới 30% diện tích bị che khuất) và tạo một vùng đệm an toàn xung quanh logo. Nhờ đó, máy ảnh vẫn đọc được toàn bộ dữ liệu của mã QR một cách chính xác.",
  },
];

const otherTools = tools
  .filter((tool) => tool.slug !== "tao-qr-code" && tool.available)
  .slice(0, 3);

export default function TaoQRCodePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <ToolBreadcrumb toolName="Tạo mã QR Code" categoryName="Tiện ích" />

      {/* Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          Tạo mã QR Code online miễn phí —{" "}
          <span className="text-gradient bg-gradient-to-r from-primary to-emerald-500">
            VietQR & Đa năng
          </span>
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Tạo mã QR nhanh chóng cho chuyển khoản ngân hàng VietQR, website, kết nối Wi-Fi,
          danh thiếp cá nhân. Tùy biến màu sắc, chấm tròn, chèn logo và xuất file SVG/PNG siêu nét.
        </p>
      </div>

      {/* Main Tool */}
      <div className="mt-8">
        <QRCodeTool />
      </div>

      {/* About Section */}
      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Công cụ Tạo mã QR Code này có gì đặc biệt?
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 pt-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Landmark size={16} />
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Chuẩn VietQR (NAPAS)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-400">
              Tạo mã QR chuyển khoản nhanh 24/7 cho hơn 20 ngân hàng tại Việt Nam (Vietcombank, MB, Techcombank, VPBank, ACB...). Người quét không lo chuyển nhầm số tài khoản.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Palette size={16} />
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Tùy biến thẩm mỹ chuyên sâu</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-400">
              Đa dạng kiểu chấm (tròn, bo góc), 3 kiểu mắt định vị, phối màu thời thượng, nền trong suốt và chèn logo thương hiệu ở trung tâm.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
                <ShieldCheck size={16} />
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">100% Bảo mật & Miễn phí</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-400">
              Mọi dữ liệu (mật khẩu Wi-Fi, số tài khoản, danh thiếp) được xử lý trực tiếp trên trình duyệt bằng Canvas và SVG. Không có dữ liệu nào bị tải lên máy chủ.
            </p>
          </div>
        </div>
      </section>

      {/* How to use */}
      <StepGuide steps={steps} />

      {/* FAQ Section */}
      <ToolFaqSection faqs={faqs} />

      {/* Related Tools */}
      {otherTools.length > 0 && (
        <section className="mt-16 space-y-6">
          <div className="border-t border-slate-200 pt-10 dark:border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Khám phá các công cụ xử lý ảnh khác
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {otherTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
