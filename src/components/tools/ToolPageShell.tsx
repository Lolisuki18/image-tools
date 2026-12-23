"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { GuideStep } from "@/components/ui/StepGuide";
import type { ToolFeature } from "@/components/tools/ToolFeatureGrid";
import type { FaqItem } from "@/components/tools/ToolFaqSection";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolFeatureGrid from "@/components/tools/ToolFeatureGrid";
import RelatedToolsSection from "@/components/tools/RelatedToolsSection";
import DraftBanner from "@/components/tools/DraftBanner";
import GuideLinks from "@/components/guides/GuideLinks";
import StepGuide from "@/components/ui/StepGuide";
import { carryState } from "@/lib/carriedState";
import { setPendingHandoff } from "@/lib/pendingHandoff";
import { getRelatedTools } from "@/lib/tools";
import { useLocale, type Locale } from "@/hooks/useLocale";

type Bilingual<T> = { vi: T; en: T };

export type ToolPageCopy = {
  /** Tiêu đề dòng đầu, vd "Tạo favicon online miễn phí —". */
  heroLine1: Bilingual<string>;
  /** Phần nhấn màu của tiêu đề. */
  heroLine2: Bilingual<string>;
  subtitle: Bilingual<string>;
  aboutHeading: Bilingual<string>;
  steps: Bilingual<GuideStep[]>;
  features: Bilingual<ToolFeature[]>;
  faqs: Bilingual<FaqItem[]>;
};

const FAQ_EN = {
  title: "Frequently Asked Questions",
  description: "Common questions about features, safety, and how to use this tool",
};

/**
 * Khung trang tool dùng chung: tiêu đề, công cụ, giới thiệu, hướng dẫn, FAQ và gợi ý tool khác.
 * Các tool mới chỉ cần khai báo `copy` song ngữ và truyền component tool làm children.
 */
export default function ToolPageShell({
  slug,
  copy,
  children,
}: {
  slug: string;
  copy: ToolPageCopy;
  children: ReactNode;
}) {
  const locale: Locale = useLocale();
  const otherTools = getRelatedTools(slug);
  const [toolKey, setToolKey] = useState(0);

  return (
    <>
      <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl dark:text-white">
        {copy.heroLine1[locale]}{" "}
        <span className="text-gradient bg-linear-to-r from-primary to-sky-400">
          {copy.heroLine2[locale]}
        </span>
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">{copy.subtitle[locale]}</p>

      <div className="mt-8">
        <DraftBanner
          slug={slug}
          onRestore={({ files, state }) => {
            // Dựng lại tool từ đầu với file và trạng thái cũ, giống hệt lúc đổi ngôn ngữ.
            setPendingHandoff({ files, suggestedToolSlug: slug });
            carryState(state);
            setToolKey(toolKey + 1);
          }}
        />
        <Fragment key={toolKey}>{children}</Fragment>
      </div>

      <section className="mt-16 space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111726]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {copy.aboutHeading[locale]}
        </h2>
        <ToolFeatureGrid features={copy.features[locale]} />
      </section>

      <StepGuide
        steps={copy.steps[locale]}
        title={locale === "en" ? "How to use" : undefined}
      />
      <ToolFaqSection
        faqs={copy.faqs[locale]}
        title={locale === "en" ? FAQ_EN.title : undefined}
        description={locale === "en" ? FAQ_EN.description : undefined}
      />
      <GuideLinks toolSlug={slug} />
      <RelatedToolsSection tools={otherTools} />
    </>
  );
}
