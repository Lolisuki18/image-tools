"use client";

import { Mail, MessageSquare, Bug, Lightbulb, Clock, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

const T = {
  heroTitle: { vi: "Liên hệ &", en: "Contact &" },
  heroTitleGradient: { vi: "Hỗ trợ người dùng", en: "User Support" },
  heroSubtitle: {
    vi: "Chúng tôi luôn sẵn sàng lắng nghe ý kiến đóng góp, phản hồi về lỗi phát sinh hoặc những ý tưởng cải tiến công cụ để phục vụ cộng đồng tốt hơn.",
    en: "We're always happy to hear your feedback, bug reports, or ideas for improving our tools to better serve the community.",
  },
  emailCardTitle: { vi: "Email hỗ trợ chính", en: "Primary Support Email" },
  emailCardDesc: {
    vi: "Mọi yêu cầu hỗ trợ kỹ thuật, hợp tác hoặc câu hỏi về bản quyền xin vui lòng gửi thư tới:",
    en: "For technical support, partnership inquiries, or copyright questions, please email:",
  },
  responseTimeTitle: { vi: "Thời gian phản hồi", en: "Response Time" },
  responseTimeDesc: {
    vi: "Chúng tôi thường kiểm tra hòm thư hàng ngày và phản hồi sớm nhất trong vòng 24–48 giờ làm việc.",
    en: "We check our inbox daily and typically respond within 24–48 business hours.",
  },
  freeSupport: { vi: "Hỗ trợ miễn phí 100%", en: "100% Free Support" },
  whenTitle: {
    vi: "Khi nào bạn nên liên hệ với chúng tôi?",
    en: "When should you contact us?",
  },
  box1Title: { vi: "Báo cáo lỗi công cụ", en: "Report a tool bug" },
  box1Desc: {
    vi: "Nếu gặp lỗi xử lý file, xin hãy gửi kèm định dạng file và loại trình duyệt bạn đang sử dụng.",
    en: "If you run into a processing error, please include the file format and browser you're using.",
  },
  box2Title: { vi: "Đề xuất tính năng mới", en: "Suggest a new feature" },
  box2Desc: {
    vi: "Bạn cần thêm một công cụ xử lý đồ họa hoặc PDF mới? Hãy chia sẻ nhu cầu với chúng tôi.",
    en: "Need a new image or PDF processing tool? Let us know what you need.",
  },
  box3Title: { vi: "Góp ý trải nghiệm UI/UX", en: "UI/UX feedback" },
  box3Desc: {
    vi: "Những đánh giá về độ mượt, giao diện Dark mode hoặc tính tiện dụng trên điện thoại luôn được hoan nghênh.",
    en: "Feedback on smoothness, dark mode, or mobile usability is always welcome.",
  },
} as const;

export default function ContactContent() {
  const locale = useLocale();

  return (
    <>
      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {T.heroTitle[locale]}{" "}
          <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-400">
            {T.heroTitleGradient[locale]}
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {T.heroSubtitle[locale]}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Email Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
            <Mail size={20} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            {T.emailCardTitle[locale]}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {T.emailCardDesc[locale]}
          </p>
          <div className="mt-4">
            <a
              href="mailto:leninh2004@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-blue-50/70 px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-primary dark:hover:text-white"
            >
              <span>leninh2004@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Thời gian phản hồi */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Clock size={20} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            {T.responseTimeTitle[locale]}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {T.responseTimeDesc[locale]}
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={15} />
            <span>{T.freeSupport[locale]}</span>
          </div>
        </div>
      </div>

      {/* Hướng dẫn gửi phản hồi */}
      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          {T.whenTitle[locale]}
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <Bug size={15} className="text-rose-500" />
              <span>{T.box1Title[locale]}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {T.box1Desc[locale]}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <Lightbulb size={15} className="text-amber-500" />
              <span>{T.box2Title[locale]}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {T.box2Desc[locale]}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <MessageSquare size={15} className="text-primary" />
              <span>{T.box3Title[locale]}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {T.box3Desc[locale]}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
