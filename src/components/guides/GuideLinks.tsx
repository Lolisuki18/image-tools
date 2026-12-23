"use client";

import { BookOpen } from "lucide-react";
import Link from "@/components/ui/LocaleLink";
import { useLocale } from "@/hooks/useLocale";
import { guides } from "@/lib/guides";

/** Bài hướng dẫn liên quan tới một tool. */
export default function GuideLinks({ toolSlug }: { toolSlug: string }) {
  const locale = useLocale();
  const related = guides.filter((guide) => guide.toolSlugs.includes(toolSlug));
  if (related.length === 0) return null;
  return (
    <section className="mt-14">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        {locale === "en" ? "Guides" : "Bài hướng dẫn"}
      </h2>
      <ul className="mt-3 space-y-2">
        {related.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={`/guides/${guide.slug}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline dark:text-blue-400"
            >
              <BookOpen size={15} className="shrink-0" />
              {guide[locale].title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
