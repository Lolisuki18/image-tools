"use client";

import { usePathname } from "next/navigation";
import { localeFromPath, type Locale } from "@/lib/localePath";

export type { Locale };

/** Ngôn ngữ do URL quyết định: /en/... là tiếng Anh, còn lại là tiếng Việt. */
export function useLocale(): Locale {
  return localeFromPath(usePathname());
}
