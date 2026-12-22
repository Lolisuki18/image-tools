"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useLocale } from "@/hooks/useLocale";
import { localizedPath } from "@/lib/localePath";

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Link nội bộ: nhận đường dẫn tiếng Việt, tự thêm /en khi đang xem bản tiếng Anh. */
export default function LocaleLink({ href, ...props }: LocaleLinkProps) {
  const locale = useLocale();
  return <Link {...props} href={localizedPath(href, locale)} />;
}
