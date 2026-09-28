import type { Metadata } from "next";
import { Mail, MessageSquare, Bug, Lightbulb, Clock, CheckCircle2 } from "lucide-react";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";

export const metadata: Metadata = {
  title: "Liên hệ & Góp ý — Hub Xử Lý Ảnh & File",
  description:
    "Thông tin liên hệ, gửi phản hồi, báo lỗi hoặc đề xuất tính năng mới cho bộ công cụ Hub Xử Lý Ảnh.",
};

export default function LienHePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <ToolBreadcrumb toolName="Liên hệ" />

      {/* Page Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          Liên hệ &amp;{" "}
          <span className="text-gradient bg-gradient-to-r from-primary via-blue-500 to-sky-400">
            Hỗ trợ người dùng
          </span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Chúng tôi luôn sẵn sàng lắng nghe ý kiến đóng góp, phản hồi về lỗi phát sinh hoặc những ý tưởng cải tiến công cụ để phục vụ cộng đồng tốt hơn.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Email Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111726]">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400">
            <Mail size={20} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Email hỗ trợ chính
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Mọi yêu cầu hỗ trợ kỹ thuật, hợp tác hoặc câu hỏi về bản quyền xin vui lòng gửi thư tới:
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
            Thời gian phản hồi
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Chúng tôi thường kiểm tra hòm thư hàng ngày và phản hồi sớm nhất trong vòng 24–48 giờ làm việc.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={15} />
            <span>Hỗ trợ miễn phí 100%</span>
          </div>
        </div>
      </div>

      {/* Hướng dẫn gửi phản hồi */}
      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Khi nào bạn nên liên hệ với chúng tôi?
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <Bug size={15} className="text-rose-500" />
              <span>Báo cáo lỗi công cụ</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Nếu gặp lỗi xử lý file, xin hãy gửi kèm định dạng file và loại trình duyệt bạn đang sử dụng.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <Lightbulb size={15} className="text-amber-500" />
              <span>Đề xuất tính năng mới</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Bạn cần thêm một công cụ xử lý đồ họa hoặc PDF mới? Hãy chia sẻ nhu cầu với chúng tôi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-xs">
              <MessageSquare size={15} className="text-primary" />
              <span>Góp ý trải nghiệm UI/UX</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Những đánh giá về độ mượt, giao diện Dark mode hoặc tính tiện dụng trên điện thoại luôn được hoan nghênh.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
