"use client";

import {
  Upload,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  Zap,
  Stamp,
} from "lucide-react";
import IdPhotoKitTool from "@/components/id-photo-kit/IdPhotoKitTool";
import { tools } from "@/lib/tools";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import StepGuide from "@/components/ui/StepGuide";
import { useLocale } from "@/hooks/useLocale";

const stepsVi = [
  {
    icon: Upload,
    title: "Tải ảnh lên",
    description: "Chọn ảnh CCCD, ảnh chân dung hoặc tài liệu cần nộp hồ sơ.",
  },
  {
    icon: SlidersHorizontal,
    title: "Chỉnh mức nén (tùy chọn)",
    description: "Kéo thanh trượt nếu cổng nộp hồ sơ giới hạn dung lượng file đính kèm.",
  },
  {
    icon: Stamp,
    title: "Đóng dấu ghi chú (tùy chọn)",
    description: "Bật tùy chọn nếu muốn ghi thêm dòng chữ nhỏ xác nhận trên ảnh.",
  },
  {
    icon: Download,
    title: "Tải ảnh kết quả",
    description:
      "1 lần bấm áp dụng cả nén + xóa metadata (+ đóng dấu nếu chọn), tải về ngay.",
  },
];

const stepsEn = [
  {
    icon: Upload,
    title: "Upload your image",
    description: "Choose an ID photo, portrait, or document you need to submit.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust compression (optional)",
    description:
      "Drag the slider if the submission portal has a strict attachment size limit.",
  },
  {
    icon: Stamp,
    title: "Stamp a note (optional)",
    description: "Turn this on if you want a small confirmation note added to the photo.",
  },
  {
    icon: Download,
    title: "Download the result",
    description:
      "One click applies compression + metadata removal (+ stamp if enabled), then downloads.",
  },
];

const featuresVi = [
  {
    icon: Zap,
    title: "Gộp sẵn 3 bước thành 1 lần bấm",
    description:
      "Không cần làm lần lượt qua từng tool riêng — nén, xóa metadata và đóng dấu chạy tự động theo đúng thứ tự.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Xóa sạch GPS/thiết bị ẩn trong ảnh",
    description:
      "Ảnh CCCD, hồ sơ thường bị lộ vị trí chụp và tên thiết bị qua metadata EXIF — công cụ này xóa sạch trước khi bạn nộp.",
  },
  {
    icon: Download,
    title: "100% Bảo mật & Miễn phí",
    description:
      "Toàn bộ xử lý diễn ra trên trình duyệt của bạn — ảnh CCCD/hồ sơ không rời khỏi thiết bị.",
    color: "emerald" as const,
  },
];

const featuresEn = [
  {
    icon: Zap,
    title: "3 steps bundled into one click",
    description:
      "No need to go through separate tools one by one — compress, strip metadata, and stamp run automatically in order.",
    color: "amber" as const,
  },
  {
    icon: ShieldCheck,
    title: "Strips hidden GPS/device data",
    description:
      "ID and application photos often leak the capture location and device name through EXIF metadata — this tool removes it before you submit.",
  },
  {
    icon: Download,
    title: "100% Secure & Free",
    description:
      "Everything is processed in your browser — your ID/application photo never leaves your device.",
    color: "emerald" as const,
  },
];

const faqsVi = [
  {
    question: "Vì sao cần xóa metadata trước khi nộp ảnh CCCD/hồ sơ?",
    answer:
      "Ảnh chụp bằng điện thoại thường chứa metadata EXIF ẩn (tọa độ GPS nơi chụp, tên/model thiết bị, thời gian chụp) — thông tin này vẫn đi kèm file dù bạn không nhìn thấy trên ảnh. Xóa đi giúp bảo vệ quyền riêng tư khi nộp lên các cổng tuyển dụng/hành chính không rõ độ an toàn.",
  },
  {
    question: "Đóng dấu ghi chú có bắt buộc không?",
    answer:
      "Không, đây là tùy chọn. Chỉ bật khi bạn cần ghi thêm dòng chữ nhỏ xác nhận (ví dụ tên, mục đích sử dụng) lên góc ảnh — phần lớn trường hợp nộp hồ sơ không cần bước này.",
  },
  {
    question:
      "Công cụ này khác gì so với dùng riêng từng tool Nén ảnh / Xóa metadata / Watermark?",
    answer:
      "Không khác về chất lượng xử lý — đây chỉ là bản đóng gói sẵn 3 bước đó theo đúng thứ tự thường dùng khi chuẩn bị hồ sơ, để bạn không phải tự làm từng bước một.",
  },
  {
    question: "Ảnh của tôi có được tải lên máy chủ nào không?",
    answer:
      "Không. Toàn bộ quá trình xử lý diễn ra ngay trên trình duyệt của bạn — kể cả ảnh CCCD/giấy tờ tùy thân cũng không rời khỏi thiết bị.",
  },
];

const faqsEn = [
  {
    question: "Why strip metadata before submitting an ID/application photo?",
    answer:
      "Phone photos usually carry hidden EXIF metadata (GPS location, device name/model, capture time) that travels with the file even though it's invisible on the image itself. Removing it protects your privacy when uploading to job or administrative portals of unknown security.",
  },
  {
    question: "Is the note stamp required?",
    answer:
      "No, it's optional. Only enable it if you need a small confirmation note (e.g. your name, intended use) in the corner of the photo — most submissions don't need this step.",
  },
  {
    question:
      "How is this different from using Compress / Remove Metadata / Watermark separately?",
    answer:
      "No difference in processing quality — this is simply those same 3 steps pre-arranged in the order commonly needed when prepping a submission, so you don't have to do each one manually.",
  },
  {
    question: "Is my photo uploaded to any server?",
    answer:
      "No. All processing happens right in your browser — even ID/personal documents never leave your device.",
  },
];

const T = {
  heroLine1: { vi: "Bộ ảnh hồ sơ / CCCD —", en: "ID Photo Kit —" },
  heroLine2: {
    vi: "nén, xóa metadata, đóng dấu trong 1 lần bấm",
    en: "Compress, Strip Metadata, Stamp — One Click",
  },
  subtitle: {
    vi: "Chuẩn bị ảnh CCCD, ảnh chân dung hoặc tài liệu trước khi nộp hồ sơ online: giảm dung lượng, xóa sạch GPS/thiết bị ẩn trong ảnh, và tùy chọn đóng dấu ghi chú — tất cả chỉ 1 lần bấm, xử lý hoàn toàn trên trình duyệt.",
    en: "Prep an ID photo, portrait, or document before submitting it online: reduce file size, strip hidden GPS/device data, and optionally stamp a note — all in one click, processed entirely in your browser.",
  },
  aboutHeading: {
    vi: "Bộ ảnh hồ sơ / CCCD dùng để làm gì?",
    en: "What is the ID Photo Kit for?",
  },
} as const;

const otherTools = tools
  .filter((tool) => tool.slug !== "id-photo-kit" && tool.available)
  .slice(0, 3);

export default function IdPhotoKitPageContent() {
  const locale = useLocale();
  const steps = locale === "en" ? stepsEn : stepsVi;
  const features = locale === "en" ? featuresEn : featuresVi;
  const faqs = locale === "en" ? faqsEn : faqsVi;

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {T.heroLine1[locale]}{" "}
        <span className="text-gradient bg-gradient-to-r from-primary to-sky-400">
          {T.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{T.subtitle[locale]}</p>

      <div className="mt-8">
        <IdPhotoKitTool />
      </div>

      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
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
