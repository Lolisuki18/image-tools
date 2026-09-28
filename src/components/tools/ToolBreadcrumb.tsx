"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home, ShieldCheck } from "lucide-react";
import { recordToolUse } from "@/lib/toolUsage";
import { useLocale } from "@/hooks/useLocale";

interface ToolBreadcrumbProps {
  toolName: string;
  categoryName?: string;
}

export default function ToolBreadcrumb({ toolName, categoryName }: ToolBreadcrumbProps) {
  // ToolBreadcrumb có mặt trên MỌI trang tool (page.tsx nào cũng render nó) —
  // là điểm chạm chung duy nhất để ghi nhận lượt dùng mà không cần sửa từng
  // page.tsx riêng lẻ. Slug lấy từ URL thay vì cần thêm prop mới.
  const locale = useLocale();
  const pathname = usePathname();
  useEffect(() => {
    const slug = pathname?.replace(/^\/+/, "");
    if (slug) recordToolUse(slug);
  }, [pathname]);

  return (
    <nav className="mb-6 flex flex-wrap items-center justify-between gap-y-2 text-xs text-slate-500 dark:text-slate-400">
      <div className="flex items-center gap-1.5">
        <Link
          href="/"
          className="flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-blue-400"
        >
          <Home size={13} />
          <span>{locale === "en" ? "Home" : "Trang chủ"}</span>
        </Link>
        <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
        {categoryName && (
          <>
            <span className="font-medium text-slate-400 dark:text-slate-500">{categoryName}</span>
            <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
          </>
        )}
        <span className="font-semibold text-slate-800 dark:text-slate-200">{toolName}</span>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
        <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
        <span>100% Client-side</span> {/* Không dịch — thuật ngữ kỹ thuật giữ nguyên ở cả 2 ngôn ngữ */}
      </div>
    </nav>
  );
}
