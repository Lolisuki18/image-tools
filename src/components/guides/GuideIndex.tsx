"use client";

import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import Link from "@/components/ui/LocaleLink";
import { useLocale } from "@/hooks/useLocale";
import { guides } from "@/lib/guides";

export default function GuideIndex() {
  const locale = useLocale();
  const isEn = locale === "en";
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Hướng dẫn" />
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        {isEn ? "Guides" : "Hướng dẫn"}
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-300">
        {isEn
          ? "Short walkthroughs for common photo and document tasks."
          : "Các bài ngắn cho những việc hay gặp với ảnh và giấy tờ."}
      </p>
      <ul className="mt-8 space-y-4">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={`/guides/${guide.slug}`}
              className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-primary/50 dark:border-slate-800 dark:bg-[#111726]"
            >
              <h2 className="font-bold text-slate-900 dark:text-white">
                {guide[locale].title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {guide[locale].description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
