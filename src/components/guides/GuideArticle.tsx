"use client";

import { ArrowRight } from "lucide-react";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import Link from "@/components/ui/LocaleLink";
import { useLocale } from "@/hooks/useLocale";
import { getGuide } from "@/lib/guides";
import { getTool } from "@/lib/tools";

export default function GuideArticle({ slug }: { slug: string }) {
  const locale = useLocale();
  const isEn = locale === "en";
  const guide = getGuide(slug)!;
  const copy = guide[locale];
  const [mainTool, ...otherTools] = guide.toolSlugs.map(getTool);
  const toolName = (tool: typeof mainTool) => (isEn ? tool.nameEn : tool.name);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName={copy.title}
        categoryName={isEn ? "Guides" : "Hướng dẫn"}
      />
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 dark:text-white">
        {copy.title}
      </h1>
      <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
        {copy.intro}
      </p>
      <Link
        href={`/${mainTool.slug}`}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        {isEn ? "Open" : "Mở công cụ"} {toolName(mainTool)}
        <ArrowRight size={16} />
      </Link>

      <h2 className="mt-10 text-xl font-bold text-slate-900 dark:text-white">
        {isEn ? "Step by step" : "Các bước thực hiện"}
      </h2>
      <ol className="mt-4 space-y-5">
        {copy.steps.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                {step.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 text-xl font-bold text-slate-900 dark:text-white">
        {isEn ? "Tips" : "Mẹo nhỏ"}
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {copy.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      {otherTools.length > 0 && (
        <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
          {isEn ? "Also useful:" : "Công cụ dùng kèm:"}{" "}
          {otherTools.map((tool, index) => (
            <span key={tool.slug}>
              {index > 0 && ", "}
              <Link
                href={`/${tool.slug}`}
                className="font-medium text-primary underline underline-offset-2 dark:text-blue-400"
              >
                {toolName(tool)}
              </Link>
            </span>
          ))}
        </p>
      )}

      <ToolFaqSection
        faqs={copy.faqs}
        title={isEn ? "Frequently Asked Questions" : undefined}
        description=""
      />
    </article>
  );
}
