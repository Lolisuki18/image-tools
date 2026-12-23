"use client";

import { useEffect } from "react";
import Link from "@/components/ui/LocaleLink";
import { usePathname } from "next/navigation";
import { ChevronRight, Home, ShieldCheck } from "lucide-react";
import { recordToolUse } from "@/lib/toolUsage";
import { useLocale } from "@/hooks/useLocale";
import { localizedPath, stripLocale } from "@/lib/localePath";
import { INFO_PAGES_EN } from "@/lib/seoEn";
import { CATEGORY_DISPLAY_NAME_EN, tools } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

interface ToolBreadcrumbProps {
  toolName: string;
  categoryName?: string;
}

const APPLICATION_CATEGORY = {
  image: "MultimediaApplication",
  ai: "MultimediaApplication",
  document: "BusinessApplication",
  utility: "UtilitiesApplication",
} as const;

export default function ToolBreadcrumb({ toolName, categoryName }: ToolBreadcrumbProps) {
  const locale = useLocale();
  const pathname = usePathname();
  useEffect(() => {
    const slug = stripLocale(pathname).slice(1);
    if (slug) recordToolUse(slug);
  }, [pathname]);

  const pageUrl = `${SITE_URL}${pathname ?? ""}`;
  const tool = tools.find((t) => `/${t.slug}` === stripLocale(pathname));
  const isEn = locale === "en";
  const infoPage =
    INFO_PAGES_EN[stripLocale(pathname).slice(1) as keyof typeof INFO_PAGES_EN];
  const displayName = isEn ? (tool?.nameEn ?? infoPage?.title ?? toolName) : toolName;
  const displayCategory =
    isEn && tool ? CATEGORY_DISPLAY_NAME_EN[tool.category] : categoryName;
  const structuredData: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isEn ? "Home" : "Trang chủ",
          item: `${SITE_URL}${localizedPath("/", locale)}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: isEn ? displayName : (tool?.name ?? toolName),
          item: pageUrl,
        },
      ],
    },
  ];
  if (tool) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: isEn ? tool.nameEn : tool.name,
      description: isEn ? tool.shortDescriptionEn : tool.shortDescription,
      url: pageUrl,
      applicationCategory: APPLICATION_CATEGORY[tool.category],
      operatingSystem: "Any (web browser)",
      inLanguage: locale,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    });
  }

  return (
    <nav className="mb-6 flex flex-col items-start gap-2 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between text-slate-500 dark:text-slate-400">
      <JsonLd data={structuredData} />
      <div className="flex items-center gap-1.5">
        <Link
          href="/"
          className="flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-blue-400"
        >
          <Home size={13} />
          <span>{locale === "en" ? "Home" : "Trang chủ"}</span>
        </Link>
        <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
        {displayCategory && (
          <>
            <span className="font-medium text-slate-500 dark:text-slate-500">
              {displayCategory}
            </span>
            <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
          </>
        )}
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {displayName}
        </span>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
        <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
        <span>100% Client-side</span>
      </div>
    </nav>
  );
}
