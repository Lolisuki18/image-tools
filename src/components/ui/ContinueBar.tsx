"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { localizedPath, stripLocale } from "@/lib/localePath";
import { useLocale } from "@/hooks/useLocale";
import {
  getLastOutput,
  nextToolSlugs,
  setLastOutput,
  subscribeLastOutput,
} from "@/lib/lastOutput";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { tools } from "@/lib/tools";

/** Hiện sau khi tải kết quả về: chuyển thẳng file đó sang tool khác. */
export default function ContinueBar() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const file = useSyncExternalStore(subscribeLastOutput, getLastOutput, () => null);

  // Sang trang khác thì gợi ý cũ hết ý nghĩa; bỏ luôn để không giữ file trong bộ nhớ.
  useEffect(() => () => setLastOutput(null), [pathname]);

  if (!file) return null;

  const next = nextToolSlugs(file, stripLocale(pathname).slice(1)).flatMap(
    (slug) => tools.find((t) => t.slug === slug) ?? []
  );

  return (
    <section
      aria-label={locale === "en" ? "Continue with this result" : "Làm tiếp với kết quả"}
      className="fixed inset-x-3 top-[4.5rem] z-[60] mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-3 shadow-xl motion-safe:animate-fade-slide-up dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-center gap-2">
        <p
          role="status"
          className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          {locale === "en" ? "Continue with" : "Làm tiếp với"} {file.name}
        </p>
        <button
          type="button"
          onClick={() => setLastOutput(null)}
          aria-label={locale === "en" ? "Close suggestions" : "Đóng gợi ý"}
          className="-my-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1">
        {next.map((tool) => (
          <button
            key={tool.slug}
            type="button"
            onClick={() => {
              setPendingHandoff({ files: [file], suggestedToolSlug: tool.slug });
              router.push(localizedPath(`/${tool.slug}`, locale));
            }}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-700 hover:bg-primary hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-primary"
          >
            <tool.icon size={14} />
            {locale === "en" ? tool.nameEn : tool.name}
          </button>
        ))}
      </div>
    </section>
  );
}
