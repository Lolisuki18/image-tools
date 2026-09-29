"use client";

import {
  Landmark,
  Palette,
  ShieldCheck,
  ListChecks,
  PencilLine,
  Download,
} from "lucide-react";
import { QRCodeTool } from "@/components/qr-code/QRCodeToolClient";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const featuresVi = [
  {
    icon: Landmark,
    title: "Chuẩn VietQR (NAPAS)",
    description:
      "Tạo mã QR chuyển khoản nhanh 24/7 cho hơn 20 ngân hàng tại Việt Nam (Vietcombank, MB, Techcombank, VPBank, ACB...). Người quét không lo chuyển nhầm số tài khoản.",
    color: "emerald" as const,
  },
  {
    icon: Palette,
    title: "Tùy biến thẩm mỹ chuyên sâu",
    description:
      "Đa dạng kiểu chấm (tròn, bo góc), 3 kiểu mắt định vị, phối màu thời thượng, nền trong suốt và chèn logo thương hiệu ở trung tâm.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Mọi dữ liệu (mật khẩu Wi-Fi, số tài khoản, danh thiếp) được xử lý trực tiếp trên trình duyệt bằng Canvas và SVG. Không có dữ liệu nào bị tải lên máy chủ.",
  },
];

const featuresEn = [
  {
    icon: Landmark,
    title: "VietQR (NAPAS) standard",
    description:
      "Generate 24/7 instant bank-transfer QR codes for 20+ Vietnamese banks (Vietcombank, MB, Techcombank, VPBank, ACB...). No risk of scanning the wrong account number.",
    color: "emerald" as const,
  },
  {
    icon: Palette,
    title: "Deep visual customization",
    description:
      "Multiple dot styles (round, rounded-square), 3 eye-marker styles, trendy color combos, transparent background, and a centered brand logo.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "100% Secure & Free",
    description:
      "All data (Wi-Fi passwords, account numbers, business cards) is processed directly in your browser using Canvas and SVG. No data is ever uploaded to a server.",
  },
];

const stepsVi = [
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

const stepsEn = [
  {
    icon: ListChecks,
    title: "Choose a QR type",
    description: "VietQR transfer, Wi-Fi, vCard, link... whatever you need.",
  },
  {
    icon: PencilLine,
    title: "Enter your info",
    description:
      "Fill in the corresponding data (account number, Wi-Fi password, link...).",
  },
  {
    icon: Palette,
    title: "Customize the look",
    description:
      "Change colors, dot style, eye markers, and add a brand logo if you like.",
  },
  {
    icon: Download,
    title: "Download the file",
    description: "Export a high-quality PNG or a vector SVG for printing.",
  },
];

const faqsVi = [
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

const faqsEn = [
  {
    question: "Is the VietQR transfer code generated here safe?",
    answer:
      "Completely safe. The entire VietQR payload is computed following the EMVCo standard and CRC16-CCITT checksum right in your browser (100% client-side). No intermediary server is used, and no account number or transfer information is ever stored.",
  },
  {
    question: "Does scanning the Wi-Fi code connect automatically?",
    answer:
      'Yes. When someone opens the Camera app on iPhone (iOS) or Android to scan the Wi-Fi QR code, the device automatically recognizes it and shows a "Join this Wi-Fi network?" prompt. Tapping join connects automatically without typing the password manually.',
  },
  {
    question: "Why download SVG instead of PNG for printing?",
    answer:
      "SVG is a mathematical vector format that can be scaled infinitely (billboard size, event backdrops, t-shirts, name cards) without ever pixelating or blurring. If you're just sharing on social media or a phone screen, a high-quality PNG is enough.",
  },
  {
    question: "Why can a dark-background / light-dot QR code be hard to scan?",
    answer:
      "Per the international ISO/IEC 18004 standard, most camera sensors and QR decoding algorithms default to looking for dark modules on a light background. When inverted (black background, white dots), some cameras or older banking apps may fail to recognize it.",
  },
  {
    question: "Does adding a logo in the center break the QR code?",
    answer:
      "No. When you add a logo, the tool automatically enables the highest error-correction level (Level H — recovers up to 30% of obscured area) and creates a safe padding zone around the logo. This lets cameras still read the full QR data accurately.",
  },
];

const T = {
  heroLine1: {
    vi: "Tạo mã QR Code online miễn phí —",
    en: "Free Online QR Code Generator —",
  },
  heroLine2: { vi: "VietQR & Đa năng", en: "VietQR & More" },
  subtitle: {
    vi: "Tạo mã QR nhanh chóng cho chuyển khoản ngân hàng VietQR, website, kết nối Wi-Fi, danh thiếp cá nhân. Tùy biến màu sắc, chấm tròn, chèn logo và xuất file SVG/PNG siêu nét.",
    en: "Quickly generate QR codes for VietQR bank transfers, websites, Wi-Fi, and personal business cards. Customize colors, dot styles, add a logo, and export crisp SVG/PNG files.",
  },
  aboutHeading: {
    vi: "Công cụ Tạo mã QR Code này có gì đặc biệt?",
    en: "What makes this QR Code Generator special?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "qr-code-generator" && tool.available)
  .slice(0, 3);

export default function QRCodePageContent() {
  const locale = useLocale();
  const features = locale === "en" ? featuresEn : featuresVi;
  const steps = locale === "en" ? stepsEn : stepsVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {T.heroLine1[locale]}{" "}
          <span className="text-gradient bg-linear-to-r from-primary to-emerald-500">
            {T.heroLine2[locale]}
          </span>
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>
      </div>

      <div className="mt-8">
        <QRCodeTool />
      </div>

      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {T.aboutHeading[locale]}
        </h2>
        <ToolFeatureGrid features={features} />
      </section>

      <StepGuide steps={steps} title={locale === "en" ? "How to use" : undefined} />
      <ToolFaqSection
        faqs={faqs}
        title={locale === "en" ? "Frequently Asked Questions" : undefined}
        description={
          locale === "en"
            ? "Common questions about features, safety, and how to use this tool"
            : undefined
        }
      />
      <RelatedToolsSection tools={otherTools} />
    </>
  );
}
