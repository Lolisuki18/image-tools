"use client";

import { useLocale } from "@/hooks/useLocale";

export default function SkipLink() {
  const locale = useLocale();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      {locale === "en" ? "Skip to main content" : "Bỏ qua, đến nội dung chính"}
    </a>
  );
}
